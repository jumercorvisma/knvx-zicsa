Integración para cliente ZICSA de Perú. Cliente con SAP BO, una sola empresa, no tiene sociedades.

Este cliente en Konvex usa 3 servicios:

- Factura de proveedores https://api.getkonvex.com/core/api/purchases/invoices
- Pagos recibidos https://api.getkonvex.com/core/api/payments/incoming-payments
- Pagos efectuados https://api.getkonvex.com/core/api/payments

Este cliente hace la contabilización por gasto dentro de un informe, es decir por cada gasto del informe se hace un POST a cualquiera de 
los tres servicios de konvex. Es decir no hace un consolidado por informe, para hacer un solo POST como sucede con otros clientes.

En src/rindegastos/rindegastos.service.ts se puede encontrar las funciones que hacen todo el trabajo y se explica a continuación:

- Tenemos arrangeEntries(dateSince, reportId), se encarga de decidir si la contalización se haría como una caja chica o como una entrega a Rendir, según lo que indique el código del campo "Tipo de interpretación" del informe.
Si es entrega a rendir (FxR) entonces se deriva a la función entregaRendir()
Si es caja chica (CC) entonces se deriva a cajaChica()
- entregaRendir() itera los gastos para decidir que tipo de arreglo se envia a konvex. La decición la hace según el grupo de la categoría
del gasto. Si es doc. sustentado envía una factura de proveedores, si es doc. no sustentado envía un pago efecutado, si es una devolución envía un pago recibido.
- cajaChica() itera los gastos para decidir que tipo de arreglo se envia a konvex. La decición la hace según el grupo de la categoría
del gasto. Si es doc. sustentado envía una factura de proveedores, si es doc. no sustentado envía un pago efecutado. Si bien son los mismos envíos que se envía en entregaRendir() la composición de los campos en los arreglos de las facturas y pagos es distinta a la de
la entregaRendir()


