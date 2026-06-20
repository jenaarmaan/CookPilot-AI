import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

class Config:
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
    
    @classmethod
    def validate(cls):
        if not cls.GEMINI_API_KEY:
            print("WARNING: GEMINI_API_KEY is not set in environment or .env file.")

Config.validate()
