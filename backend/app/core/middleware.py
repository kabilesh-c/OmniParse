from fastapi import Request
from fastapi.responses import JSONResponse
from datetime import datetime

class LoggingMiddleware:
    """Middleware for logging requests"""
    
    def __init__(self, app):
        self.app = app
    
    async def __call__(self, request: Request, call_next):
        start_time = datetime.now()
        
        response = await call_next(request)
        
        process_time = (datetime.now() - start_time).total_seconds()
        
        # Add processing time header
        response.headers["X-Process-Time"] = str(process_time)
        
        return response
