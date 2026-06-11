from fastapi import FastAPI, Response
from controllers.productController import create_product,get_products,get_product_by_id,delete_product_by_ID,update_product_by_ID
from models.productModel  import Product
app = FastAPI()

from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.post("/product")
async def create_product_tr(product: Product, response: Response):
    return await create_product(product, response)

@app.get("/getProduct")
async def get_products_api(response: Response):
    return await get_products(response)

@app.get("/getProductbyID/{id}")
async def get_product_api(id: str, response: Response):
    return await get_product_by_id(id, response)

@app.delete("/deleteProductbyID/{id}")
async def delete_product(id: str, response: Response):
    return await delete_product_by_ID(id, response)

@app.put("/updateProductbyID/{id}")
async def update_product(id: str,product:Product, response: Response):
    return await update_product_by_ID(id, product, response)
