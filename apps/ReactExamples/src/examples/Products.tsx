import { useEffect, useState } from "react"

type Product = {
  id: number;
  name: string;
  price: number;
  category: string;
}

const BASE_URL = "http://localhost:3200"

export function Products() {
  const [products, setProducts] = useState<Product[]>();
  const [draftProduct, setDraftProduct] = useState<Product>();
  const [editableRow, setEditableRow] = useState<number | null>(null);

  async function fetchProducts() {
    const resposne = await fetch(`${BASE_URL}/api/products`);
    const productsData = await resposne.json();
    console.log(productsData);
    setProducts(productsData.data);
  }

  async function updateProduct(draftProd:Product) {
    console.log(draftProd)
    const response  = await fetch(`${BASE_URL}/api/products/${draftProd.id}`, {
      method: 'PATCH',
      body: JSON.stringify(draftProd),
      headers: {"content-type": "application/json"}
    });
    const productData = await response.json();
    const updatedRow = productData.data;
    setProducts((oldProducts) => {
      return oldProducts.map(product => {
        if(product.id == updatedRow.id) {
          return updatedRow;
        } else {
          return product;
        }
      })
    });
    setEditableRow(null);
    console.log('Update product: ', productData);
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  function setEditMode(product: Product) {
    setDraftProduct(product);
    setEditableRow(product.id)
  }
  return <><table>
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
        {products?.map(product => {
          if(editableRow === product.id){
              return <tr key={product.id}><td>{product.id}</td>
              <td><input type="text" value={draftProduct.name} onChange={(e) => setDraftProduct({...draftProduct, name: e.target.value})}></input></td>
              <td><input type="text" value={draftProduct.price} onChange={(e) => setDraftProduct({...draftProduct, price: e.target.value})}></input></td>
              <td><input type="text" value={draftProduct.category} onChange={(e) => setDraftProduct({...draftProduct, category: e.target.value})}></input></td>
              <td>
                <button onClick={() => updateProduct(draftProduct)}>✅</button>
                <button onClick={(e) => setEditableRow(null)}>❌</button>
              </td>
              </tr>
          }
          return <tr key={product.id}>
            <td>{product.id}</td>
            <td>{product.name}</td>
            <td>{product.price}</td>
            <td>{product.category}</td>
            <td>
              { editableRow !== product.id && <button onClick={() => setEditMode(product)}>✏️</button>}
            </td>
        </tr>
        })}
        
      </tbody>
    </table></>
}

