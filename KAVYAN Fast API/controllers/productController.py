from fastapi import Response

from dbconnect import productCollection
from models.productModel import Product


def _parse_product_id(id):
    try:
        return int(id)
    except (TypeError, ValueError):
        return None
    
async def create_product(product: Product, response: Response):
    try:
        highest_product = await productCollection.find_one(
            {"id": {"$type": "number"}},
            sort=[("id", -1)],
            projection={"id": 1}
        )
        highest_id = highest_product.get("id", 0) if highest_product else 0

        product_data = product.dict()
        product_data["id"] = highest_id + 1

        await productCollection.insert_one(product_data)
        product_data.pop("_id", None)

        response.status_code = 201
        return {
            "is_successful": True,
            "message": "product created successfully",
            "product_id": product_data["id"],
            "product": product_data
        }
    except Exception as e:
        response.status_code = 500
        return {
            "is_successful": False,
            "message": "error occurred while creating product",
            "error": str(e)
        }

async def get_products(response: Response):
    try:
        products = []

        async for product in productCollection.find(
            {"id": {"$type": "number"}},
            {"_id": 0}
        ).sort("id", 1):
            products.append(product)

        response.status_code = 200
        return {
            "is_successful": True,
            "result": products
        }
    except Exception as e:
        response.status_code = 500
        return {
            "is_successful": False,
            "message": "error occurred while retrieving products",
            "error": str(e)
        }

async def get_product_by_id(id, response):
    product_id = _parse_product_id(id)
    if product_id is None:
        response.status_code = 400
        return {
            "isSuccess": False,
            "message": "Invalid product id"
        }

    try:
        product = await productCollection.find_one({"id": product_id}, {"_id": 0})
        if product:
            response.status_code = 200
            return {
                "isSuccess": True,
                "message": "Product retrieved successfully",
                "product": product
            }

        response.status_code = 404
        return {
            "isSuccess": False,
            "message": "Product not found"
        }
    except Exception as e:
        response.status_code = 500
        return {
            "isSuccess": False,
            "message": "error occurred while retrieving product",
            "error": str(e)
        }

async def delete_product_by_ID(id, response):
    product_id = _parse_product_id(id)
    if product_id is None:
        response.status_code = 400
        return {
            "is_successful": False,
            "message": "Invalid product id"
        }

    try:
        result = await productCollection.delete_one({"id": product_id})
        if result.deleted_count == 1:
            response.status_code = 200
            return {
                "is_successful": True,
                "message": "successfully deleted"
            }

        response.status_code = 404
        return {
            "is_successful": False,
            "message": "not found"
        }
    except Exception as e:
        response.status_code = 500
        return {
            "is_successful": False,
            "message": "error occurred while deleting product",
            "error": str(e)
        }

async def update_product_by_ID(id, product, response):
    product_id = _parse_product_id(id)
    if product_id is None:
        response.status_code = 400
        return {
            "isSuccess": False,
            "message": "Invalid product id"
        }

    try:
        product_data = product.dict()
        product_data.pop("id", None)

        result = await productCollection.update_one(
            {"id": product_id},
            {"$set": product_data}
        )
        if result.matched_count == 1:
            response.status_code = 200
            return {
                "isSuccess": True,
                "message": "updated successfully"
            }

        response.status_code = 404
        return {
            "isSuccess": False,
            "message": "not found"
        }
    except Exception as e:
        response.status_code = 500
        return {
            "isSuccess": False,
            "message": "error occurred while updating",
            "error": str(e)
        }
