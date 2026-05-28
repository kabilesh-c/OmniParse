"""Redis client for job queue and caching"""
import redis.asyncio as redis
from app.core.config import settings
import json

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
        """Close connection"""
        if self.client:
            await self.client.close()


# Global singleton instance
redis_client = RedisClient()
