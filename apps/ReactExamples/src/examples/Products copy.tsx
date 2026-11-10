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
  id: number | null;
  name: string;
  price: number;
  category: string;

}

//   13 plain CSS
export function Products() {

  const [productsData, setProductsData] = useState<Product[]>([]);
  const [editinId, setEditingId] = useState<number | null>();
  const [error, setError] = useState<string | null>(null);
  const [draftProduct, setDraftProduct] = useState<Product>({id: null, name: "", price: 0, category: ""});
  const [search, setSearch] = useState<string>("");
  const debouncedSearch = useDebounce(search, 500);

  useEffect(() => {
    searchProduct(debouncedSearch);
  }, [debouncedSearch]);

  const getProducts = async() => {
    const response = await fetch(`${baseURL}/api/products`);
    const products = await response.json();
    console.log(products);
    setProductsData(products.data);
    return products;
  }

  const searchProduct = (value:string) => {
    console.log(value);
  }

  

  const saveEdit = async ( draftProduct: Product ) => {
    const response = await fetch(`${baseURL}/api/products/${draftProduct.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" }, // without this, Express does not read the body, so nothing is updated
      body: JSON.stringify(draftProduct)
    });
    const data = await response.json();
    if(!response.ok) { setError("There is some issue in the backend"); return; }
    setError(null);
    console.log("Server response: ",data);
    // Show what the server saved (data.data), not what was typed: the screen then always matches the backend.
    setProductsData((previousProduct) => {
      return previousProduct.map(product => {
        return product.id === draftProduct.id ? data.data : product;
      })
    })
    setEditingId(null)
  }

  const setEdit = (product:Product) => {
    setEditingId(product.id);
    setDraftProduct(product);
  }

  useEffect(() => {
    getProducts();
  }, [])
  return <>
    <p>Products page: start building here.</p>
    <h3>Products</h3>
    {error && <p>{error}</p>}
    <input type="text" onChange={(event) => setSearch(event.target.value)} ></input>
    <table>
      <thead>
        <tr>
          <th>Id</th>
          <th>Name</th>
          <th>Price</th>
          <th>Category</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {productsData.map((product: Product) => {
          if(product.id === editinId ) { 
            return <tr key={product.id}>
              <td>{product.id}</td>
              <td><input type="text" value={draftProduct.name} onChange={(event) => setDraftProduct({...draftProduct, name: event.target.value})}></input></td>
              <td><input type="text" value={draftProduct.price} onChange={(event) => setDraftProduct({...draftProduct, price: parseInt(event.target.value)})}></input></td>
              <td><input type="text" value={draftProduct.category} onChange={(event) => setDraftProduct({...draftProduct, category: event.target.value})}></input></td>
              <td>
                <button onClick={() => saveEdit(draftProduct)}>✅</button>
                <button onClick={() => setEditingId(null)}>❌</button>
              </td>
            </tr>
          }
          return <tr key={product.id}>
            <td>{product.id}</td>
            <td>{product.name}</td>
            <td>{product.price}</td>
            <td>{product.category}</td>
            <td><button onClick={() => setEdit(product)}>Edit</button></td>
          </tr>
        })}
      </tbody>
    </table>
  </>;
}



export const useDebounce = function(value: string, delay:number = 500) {
  const [debounced, setDebounced] = useState<string>();
  useEffect(function() {
    const timeoutId:number = setTimeout(() => setDebounced(value), delay);
    return () => {
      return clearTimeout(timeoutId);
    }
  }, [value, delay]);
  return debounced;
} 