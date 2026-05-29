"""Redis client for job queue and caching with fallback to in-memory storage"""
import redis.asyncio as redis
from app.core.config import settings
import json
import asyncio
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional

logger = logging.getLogger(__name__)

# Redis connection pool
_redis_pool = None


async def get_redis_client():
    """Get or create Redis async client"""
    global _redis_pool
    
    if _redis_pool is None:
        _redis_pool = await redis.from_url(
            settings.REDIS_URL,
            encoding="utf8",
            decode_responses=True,
            retry_on_timeout=True,
        )
    
    return _redis_pool


class RedisClient:
    """Wrapper for async Redis operations"""
    
    def __init__(self):
        self.client = None
    
    async def connect(self):
        self.client = await get_redis_client()
    
    async def set(self, key: str, value: str, ex: int = None):
        """Set key with optional expiration"""
        await self.client.set(key, value, ex=ex)
    
    async def setex(self, key: str, seconds: int, value: str):
        """Set key with expiration"""
        await self.client.setex(key, seconds, value)
    
    async def get(self, key: str) -> str | None:
        """Get value by key"""
        return await self.client.get(key)
    
    async def delete(self, key: str):
        """Delete key"""
        await self.client.delete(key)
    
    async def exists(self, key: str) -> bool:
        """Check if key exists"""
        return await self.client.exists(key)
    
    async def rpush(self, key: str, *values):
        """Append values to list"""
        await self.client.rpush(key, *values)
    
    async def lrange(self, key: str, start: int, stop: int) -> list:
        """Get range of list items"""
        return await self.client.lrange(key, start, stop)
    
    async def lpop(self, key: str, count: int = 1):
        """Pop items from list"""
        return await self.client.lpop(key, count)
    
    async def expire(self, key: str, seconds: int):
        """Set key expiration"""
        await self.client.expire(key, seconds)
    
    async def close(self):
        if self.client:
            await self.client.close()


class ResilientRedisClient:
    """Redis client with in-memory fallback for graceful degradation"""
    
    def __init__(self):
        self.redis_client: Optional[redis.Redis] = None
        self.fallback_store: Dict[str, tuple[Any, Optional[float]]] = {}
        self.fallback_lists: Dict[str, List[str]] = {}
        self.is_degraded = False
        self.retry_count = 0
        self.max_retries = 3
    
    async def _ensure_connected(self) -> bool:
        """Attempt to connect to Redis with retry logic"""
        if self.redis_client is not None:
            return True
        
        if self.retry_count >= self.max_retries:
            if not self.is_degraded:
                logger.warning("Redis unavailable, using in-memory fallback")
                self.is_degraded = True
            return False
        
        try:
            self.redis_client = await redis.from_url(
                settings.REDIS_URL,
                encoding="utf8",
                decode_responses=True,
                retry_on_timeout=True,
            )
            logger.info("Connected to Redis successfully")
            self.is_degraded = False
            self.retry_count = 0
            return True
        except Exception as e:
            self.retry_count += 1
            logger.error(f"Failed to connect to Redis (attempt {self.retry_count}/{self.max_retries}): {e}")
            return False
    
    async def get(self, key: str) -> Optional[str]:
        """Get value by key with fallback"""
        if await self._ensure_connected():
            try:
                return await self.redis_client.get(key)
            except Exception as e:
                logger.error(f"Redis get failed for {key}: {e}, using fallback")
        
        # Fallback: check in-memory store
        if key in self.fallback_store:
            value, expiry = self.fallback_store[key]
            if expiry is None or datetime.now().timestamp() < expiry:
                return value
            else:
                del self.fallback_store[key]
        
        return None
    
    async def set(self, key: str, value: str, ex: Optional[int] = None):
        """Set key with optional expiration"""
        if await self._ensure_connected():
            try:
                await self.redis_client.set(key, value, ex=ex)
                return
            except Exception as e:
                logger.error(f"Redis set failed for {key}: {e}, using fallback")
        
        # Fallback: store in memory
        expiry = None
        if ex:
            expiry = (datetime.now() + timedelta(seconds=ex)).timestamp()
        self.fallback_store[key] = (value, expiry)
    
    async def setex(self, key: str, seconds: int, value: str):
        """Set key with expiration"""
        await self.set(key, value, ex=seconds)
    
    async def delete(self, key: str):
        """Delete key with fallback"""
        if await self._ensure_connected():
            try:
                await self.redis_client.delete(key)
                return
            except Exception as e:
                logger.error(f"Redis delete failed for {key}: {e}, using fallback")
        
        # Fallback: remove from memory
        self.fallback_store.pop(key, None)
        self.fallback_lists.pop(key, None)
    
    async def exists(self, key: str) -> bool:
        """Check if key exists"""
        if await self._ensure_connected():
            try:
                return await self.redis_client.exists(key) > 0
            except Exception as e:
                logger.error(f"Redis exists failed for {key}: {e}, using fallback")
        
        # Fallback: check in memory
        if key in self.fallback_store:
            value, expiry = self.fallback_store[key]
            if expiry is None or datetime.now().timestamp() < expiry:
                return True
            else:
                del self.fallback_store[key]
        
        return key in self.fallback_lists
    
    async def rpush(self, key: str, *values):
        """Append values to list"""
        if await self._ensure_connected():
            try:
                await self.redis_client.rpush(key, *values)
                return
            except Exception as e:
                logger.error(f"Redis rpush failed for {key}: {e}, using fallback")
        
        # Fallback: use in-memory list
        if key not in self.fallback_lists:
            self.fallback_lists[key] = []
        self.fallback_lists[key].extend(values)
    
    async def lrange(self, key: str, start: int, stop: int) -> List[str]:
        """Get range of list items"""
        if await self._ensure_connected():
            try:
                return await self.redis_client.lrange(key, start, stop)
            except Exception as e:
                logger.error(f"Redis lrange failed for {key}: {e}, using fallback")
        
        # Fallback: use in-memory list
        if key in self.fallback_lists:
            items = self.fallback_lists[key]
            return items[start:stop+1] if stop != -1 else items[start:]
        
        return []
    
    async def lpop(self, key: str, count: int = 1) -> List[str]:
        """Pop items from list"""
        if await self._ensure_connected():
            try:
                result = await self.redis_client.lpop(key, count)
                return result if isinstance(result, list) else [result] if result else []
            except Exception as e:
                logger.error(f"Redis lpop failed for {key}: {e}, using fallback")
        
        # Fallback: use in-memory list
        if key in self.fallback_lists:
            items = self.fallback_lists[key]
            result = items[:count]
            self.fallback_lists[key] = items[count:]
            return result
        
        return []
    
    async def expire(self, key: str, seconds: int):
        """Set key expiration"""
        if await self._ensure_connected():
            try:
                await self.redis_client.expire(key, seconds)
                return
            except Exception as e:
                logger.error(f"Redis expire failed for {key}: {e}, using fallback")
        
        # Fallback: update expiry in memory
        if key in self.fallback_store:
            value, _ = self.fallback_store[key]
            expiry = (datetime.now() + timedelta(seconds=seconds)).timestamp()
            self.fallback_store[key] = (value, expiry)
    
    async def close(self):
        """Close Redis connection"""
        if self.redis_client:
            try:
                await self.redis_client.close()
                logger.info("Redis connection closed")
            except Exception as e:
                logger.error(f"Error closing Redis connection: {e}")
        
        # Clear fallback stores on shutdown
        self.fallback_store.clear()
        self.fallback_lists.clear()


# Global singleton instance - use resilient client for better reliability
redis_client = ResilientRedisClient()
