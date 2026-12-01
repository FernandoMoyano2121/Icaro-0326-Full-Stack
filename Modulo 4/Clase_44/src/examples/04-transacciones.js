import pool from "../../db/conexion.js";

// ── Objetivo ──
// Una transacción agrupa varias operaciones en un "todo o nada":
// si todas salen bien se guardan (COMMIT); si alguna falla, se deshacen todas (ROLLBACK).
// Acá: crear un producto y asignarle una categoría. Si la categoría no existe,
// el producto tampoco debe quedar guardado.

async function crearProducto(nombre, precio, categoriaId) {
  const conexion = await pool.getConnection(); // la transacción necesita UNA conexión fija
  try {
    await conexion.beginTransaction();

    const [res] = await conexion.execute(
      "INSERT INTO productos (nombre, precio) VALUES (?, ?)",
      [nombre, precio],
    );
    await conexion.execute(
      "INSERT INTO producto_categoria (producto_id, categoria_id) VALUES (?, ?)",
      [res.insertId, categoriaId],
    );

    await conexion.commit();
    console.log(`✅ COMMIT: "${nombre}" guardado`);
  } catch (error) {
    await conexion.rollback();
    console.log(`❌ ROLLBACK: "${nombre}" descartado (${error.code})`);
  } finally {
    conexion.release();
  }
}

await crearProducto("Tablet Pro", 450000, 1); // categoría existe    → COMMIT
await crearProducto("Smartwatch X", 180000, 999); // categoría no existe → ROLLBACK

const [rows] = await pool.execute(
  "SELECT nombre FROM productos WHERE nombre IN ('Tablet Pro', 'Smartwatch X')",
);
console.table(rows); // solo aparece "Tablet Pro"

await pool.end();
