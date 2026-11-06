// PRODUCTS example (you build it step by step).
// The API is in apps/NodeExamples/products-api (yarn products-api:dev, port 3200); vite.config.ts forwards /products-api to it.
//
// Steps:
//   8  fetch the list with useState + useEffect and show it in a table
//   9  search box and category dropdown
//   10 inline add row
//   11 POST from Save, show the API's error messages
//   12 edit and delete icons (switched off for now)

import { useEffect, useState } from "react";

const baseURL = "http://localhost:3200"

type Product = {
  id: Number;
  name: String;
  price: Number;
  category: String;

}

//   13 plain CSS
export function Products() {

  const [productsData, setProductsData] = useState([]);

  const getProducts = async() => {
    const response = await fetch(`${baseURL}/api/products`);
    const products = await response.json();
    console.log(products);
    setProductsData(products.data);
    return products;
  }

  useEffect(() => {
    getProducts();
  }, [])
  return <>
    <p>Products page: start building here.</p>
    <h3>Products</h3>
    <table>
      <thead>
        <tr>
          <td>Id</td>
          <td>Name</td>
          <td>Price</td>
          <td>Category</td>
          <td>Actions</td>
        </tr>
      </thead>
      <tbody>
        {productsData.map((product: any) => {
          return <tr key={product.id}>
            <td>{product.id}</td>
            <td>{product.name}</td>
            <td>{product.price}</td>
            <td>{product.category}</td>
          </tr>
        })}
      </tbody>
    </table>
  </>;
}
