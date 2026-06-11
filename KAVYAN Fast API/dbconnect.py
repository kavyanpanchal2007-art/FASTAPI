from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import os 
 
load_dotenv()

client = AsyncIOMotorClient(os.getenv("DB_LINK"))

productDB = client["productDB"]
productCollection = productDB["products"]