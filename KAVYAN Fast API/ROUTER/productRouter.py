from fastapi import APIRouter,Response
from controllers.productController import create_product,delete_product_by_ID,get_product_by_id,get_products,update_product_by_ID
from models.productModel import Product

Product_router=APIRouter(prefix="/product")
@Product_router.post("/product")
async def create_product_tr(product: Product, response: Response):
    return await create_product(product, response)

@Product_router.get("/getProduct")
async def get_products_api(response: Response):
    return await get_products(response)

@Product_router.get("/getProductbyID/{id}")
async def get_product_api(id: str, response: Response):
    return await get_product_by_id(id, response)

@Product_router.delete("/deleteProductbyID/{id}")
async def delete_product(id: str, response: Response):
    return await delete_product_by_ID(id, response)

@Product_router.put("/updateProductbyID/{id}")
async def update_product(id: str,product:Product, response: Response):
    return await update_product_by_ID(id, product, response)
