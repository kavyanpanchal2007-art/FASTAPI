from pydantic import BaseModel
from typing import Optional

class Product (BaseModel):
   id:Optional[int]=0
   name:str
   price:int
   description:str