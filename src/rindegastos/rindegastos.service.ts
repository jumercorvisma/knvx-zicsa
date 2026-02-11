import { Injectable, Inject, forwardRef } from '@nestjs/common';
import axios, { AxiosRequestConfig } from 'axios';
import { devolucionEntry } from 'src/konvex/devolucion.interface';
import { pagoEfectuadoEntry } from 'src/konvex/pagoEfectuado.interface';
import { facturaProveedores } from 'src/konvex/facturaProveedor.interface';
import { KonvexService } from 'src/konvex/konvex.service';
import { CreateExpense } from './entities/gasto.entity';
import { ExpenseReport } from './entities/rindegasto.entity';


@Injectable()
export class RindegastosService {

  constructor (
    @Inject(forwardRef(() => KonvexService)) private readonly konvexService: KonvexService,
  ) {}

//Esta es la función principal que decide como se contabiliza a SAP en base al tipo de informe, según el campo "Tipo de Interpretación"
//si el tipo de interpretación es FxR entonces pasaría a la función entregaRendir, si es CC pasa a CajaChica
  async arrangeEntries(dateSince: Date, reportId: string) {
    
    //Definimos los arreglos con sus interfaces

 
    let informesConsultados: ExpenseReport[] = await this.findAll(dateSince, reportId);

    var report = informesConsultados;

    var reportType = report['ExtraFields'].find(field => field.Name === "Tipo de Interpretación")?.Code;

    //Revisar la interpretación del informe para saber que enviar


            if (reportType == "FxR"){

              await this.entregaRendir(dateSince, reportId)

            }

  
            if (reportType == "CC"){

              await this.cajaChica(dateSince,reportId)

            }

         return 'Sincronización finalizada' ;
       
}


   
  


async cajaChica(dateSince: Date, reportId: string){
    try{


    let informesConsultados: ExpenseReport[] = await this.findAll(dateSince, reportId)
    var report = informesConsultados;

    //En la función de CajaChica se contabilizan facturas y pagos efectuados según el grupo de la categoría del gasto:

    //Iteramos los gastos del informe, ya que según el grupo de la categoría del gasto hay una estructura de la factura que se envía a SAP,
    //es decir, si es un Documento sustentado (Doc. Sustentados) se envía una factura 
    //si es un Documento no sustentado (Doc. NO Sustentado) se envía un pago Efectuado
    
    var expenses = await this.findExpenses(dateSince, report['Id']);

    for (var expense of expenses['Expenses']) {
          
            await new Promise(resolve => setTimeout(resolve, 20000))

            //Busca la categoría del gasto para obtener el grupo
            //con el grupo se decide la forma en como se creará el asiento en SAP

            var groupCategory = await expense.CategoryGroup;
            console.log("El grupo es " + groupCategory)

            //Si el grupo de la categoría es documento sustenado, entonces creamos en SAP un "factura de proveedores" 

            if (groupCategory == "Doc. Sustentados"){
          
              let facturaProveedor: facturaProveedores[] = [];

              const fechaContabilizacion = expense['ExtraFields'].find(field => field.Name === "Fecha de Contabilización")?.Value;
              const docDateFinal = (fechaContabilizacion && fechaContabilizacion.trim() !== "") ? fechaContabilizacion : expense['IssueDate'];
              const numDoc = expense['ExtraFields'].find(field => field.Name === "Número de Documento").Value;
              const partes = numDoc.split('-');
              const serie = partes[0];
              const correlativo = Number(partes[1]).toString();

              //La factura puede tener una o dos líneas, eso dependerá si el campo "Monto Total 2" viene vacío o no, para ello revisamos el valor y se decide cual arreglo envíar (el de una línea o el de dos líneas)

              const total2 = expense['ExtraFields'].find(field => field.Name === "Monto Total 2").Value;

              //Este sería con una linea
          
              if (total2=== "") {
               facturaProveedor.push(
                {
                  sap: {
                    DocType: expense['ExtraFields'].find(field => field.Name === "dDocument_Items").Code,
                    DocDate: docDateFinal,
                    TaxDate: expense['IssueDate'],
                    Project: expense['ExtraFields'].find(field => field.Name === "Proyecto").Code,
                    CardCode: expense['ExtraFields'].find(field => field.Name === "Código de Proveedor").Code+expense['ExtraFields'].find(field => field.Name === "Ruc de Proveedor").Value,//"PL20601430470",
                    DocCurrency: expense['Currency'] = expense['Currency'] === 'PEN' ? 'SOL' : expense['Currency'],
                    DocTotal: expense['Total'],
                    Comments: expense['Note'],
                    NumAtCard: expense['ExtraFields'].find(field => field.Name === "Tipo de Documento Sustentado").Code+serie+"-"+correlativo, 
                    DocumentLines: [
                      {
                        ParentKey: serie+"-"+correlativo,
                        LineNum: "0",
                        ItemCode: expense['CategoryCode'],
                        ItemDescription: expense['Note'],
                        PriceAfterVAT: expense['ExtraFields'].find(field => field.Name === "Monto Total 1").Value,
                        TaxOnly: expense['ExtraFields'].find(field => field.Name === "TaxOnly").Code,
                        TaxCode: expense['ExtraFields'].find(field => field.Name === "Tipo de Impuesto 1").Code,
                        TaxType: expense['ExtraFields'].find(field => field.Name === "TaxType").Code,
                        FreeText: expense['Note'],
                        MeasureUnit: expense['ExtraFields'].find(field => field.Name === "Servicio/Producto").Code,
                        TaxLiable: expense['ExtraFields'].find(field => field.Name === "TaxLiable").Code,
                        CostingCode: expense['ExtraFields'].find(field => field.Name === "CECO 1 - Modelo de Negocio").Code,
                        ProjectCode: expense['ExtraFields'].find(field => field.Name === "Proyecto").Code,
                        CostingCode2: expense['ExtraFields'].find(field => field.Name === "CECO 2 - Unidades").Code,
                        CostingCode3: expense['ExtraFields'].find(field => field.Name === "CECO 3 - Área").Code,
                        CostingCode4: expense['ExtraFields'].find(field => field.Name === "CECO 4 - Labores").Code,
                        CostingCode5: expense['ExtraFields'].find(field => field.Name === "CECO 5 - Equipos").Code,
                        U_BPP_CTAD: expense['CategoryGroupCode'],
                        U_tipoOpT12: expense['ExtraFields'].find(field => field.Name === "U_tipoOpT12").Code,
                        U_BPP_OPER: expense['ExtraFields'].find(field => field.Name === "Operación Exonerada o Inafecta 1").Code,
                        U_CL_PRE_CUENTA: expense['ExtraFields'].find(field => field.Name === "Partida Presupuestaria").Code,
                        WarehouseCode: expense['ExtraFields'].find(field => field.Name === "WarehouseCode").Code,
                        WTLiable: expense['ExtraFields'].find(field => field.Name === "WtLiable").Code
                      }
                    ],
                    U_BPP_MDTD: expense['ExtraFields'].find(field => field.Name === "Tipo de Documento Sustentado").Code,
                    U_BPV_SERI: serie+"-"+expense['ExtraFields'].find(field => field.Name === "Tipo de Documento Sustentado").Code,      
                    U_BPV_NCON2: correlativo, 
                    U_BPP_MDSD: serie,      
                    U_BPP_MDCD: correlativo,
                    U_VS_AFEDET: expense['ExtraFields'].find(field => field.Name === "U_VS_AFEDET").Code,
                    U_NUMCC: report['FundId'],
                    U_INFORME: report['ReportNumber']
                   
                  }})

              }

              else {

                //Este sería con dos lineas

               facturaProveedor.push(
                {
                  sap: {
                    DocType: expense['ExtraFields'].find(field => field.Name === "dDocument_Items").Code,
                    DocDate: docDateFinal,
                    TaxDate: expense['IssueDate'],
                    Project: expense['ExtraFields'].find(field => field.Name === "Proyecto").Code,
                    CardCode: expense['ExtraFields'].find(field => field.Name === "Código de Proveedor").Code+expense['ExtraFields'].find(field => field.Name === "Ruc de Proveedor").Value,//"PL20601430470",
                    DocCurrency: expense['Currency'] = expense['Currency'] === 'PEN' ? 'SOL' : expense['Currency'],
                    DocTotal: expense['Total'],
                    Comments: expense['Note'],
                    NumAtCard: expense['ExtraFields'].find(field => field.Name === "Tipo de Documento Sustentado").Code+serie+"-"+correlativo, 
                    DocumentLines: [
                      
                      {
                        ParentKey: expense['ExtraFields'].find(field => field.Name === "Número de Documento").Value,
                        LineNum: "0",
                        ItemCode: expense['CategoryCode'],
                        ItemDescription: expense['Note'],
                        PriceAfterVAT: expense['ExtraFields'].find(field => field.Name === "Monto Total 1").Value,
                        TaxOnly: expense['ExtraFields'].find(field => field.Name === "TaxOnly").Code,
                        TaxCode: expense['ExtraFields'].find(field => field.Name === "Tipo de Impuesto 1").Code,
                        TaxType: expense['ExtraFields'].find(field => field.Name === "TaxType").Code,
                        FreeText: expense['Note'],
                        MeasureUnit: expense['ExtraFields'].find(field => field.Name === "Servicio/Producto").Code,
                        TaxLiable: expense['ExtraFields'].find(field => field.Name === "TaxLiable").Code,
                        CostingCode: expense['ExtraFields'].find(field => field.Name === "CECO 1 - Modelo de Negocio").Code,
                        ProjectCode: expense['ExtraFields'].find(field => field.Name === "Proyecto").Code,
                        CostingCode2: expense['ExtraFields'].find(field => field.Name === "CECO 2 - Unidades").Code,
                        CostingCode3: expense['ExtraFields'].find(field => field.Name === "CECO 3 - Área").Code,
                        CostingCode4: expense['ExtraFields'].find(field => field.Name === "CECO 4 - Labores").Code,
                        CostingCode5: expense['ExtraFields'].find(field => field.Name === "CECO 5 - Equipos").Code,
                        U_BPP_CTAD: expense['CategoryGroupCode'],
                        U_tipoOpT12: expense['ExtraFields'].find(field => field.Name === "U_tipoOpT12").Code,
                        U_BPP_OPER: expense['ExtraFields'].find(field => field.Name === "Operación Exonerada o Inafecta 1").Code,
                        U_CL_PRE_CUENTA: expense['ExtraFields'].find(field => field.Name === "Partida Presupuestaria").Code,
                        WarehouseCode: expense['ExtraFields'].find(field => field.Name === "WarehouseCode").Code,
                        WTLiable: expense['ExtraFields'].find(field => field.Name === "WtLiable").Code
                      },
                      {
                        ParentKey: expense['ExtraFields'].find(field => field.Name === "Número de Documento").Value,
                        LineNum: "1",
                        ItemCode: expense['CategoryCode'],
                        ItemDescription: expense['Note'],
                        PriceAfterVAT: expense['ExtraFields'].find(field => field.Name === "Monto Total 2").Value,
                        TaxOnly: expense['ExtraFields'].find(field => field.Name === "TaxOnly").Code,
                        TaxCode: expense['ExtraFields'].find(field => field.Name === "Tipo de Impuesto 2").Code,
                        TaxType: expense['ExtraFields'].find(field => field.Name === "TaxType").Code,
                        FreeText: expense['Note'],
                        MeasureUnit: expense['ExtraFields'].find(field => field.Name === "Servicio/Producto").Code,
                        TaxLiable: expense['ExtraFields'].find(field => field.Name === "TaxLiable").Code,
                        CostingCode: expense['ExtraFields'].find(field => field.Name === "CECO 1 - Modelo de Negocio").Code,
                        ProjectCode: expense['ExtraFields'].find(field => field.Name === "Proyecto").Code,
                        CostingCode2: expense['ExtraFields'].find(field => field.Name === "CECO 2 - Unidades").Code,
                        CostingCode3: expense['ExtraFields'].find(field => field.Name === "CECO 3 - Área").Code,
                        CostingCode4: expense['ExtraFields'].find(field => field.Name === "CECO 4 - Labores").Code,
                        CostingCode5: expense['ExtraFields'].find(field => field.Name === "CECO 5 - Equipos").Code,
                        U_BPP_CTAD: expense['CategoryGroupCode'],
                        U_tipoOpT12: expense['ExtraFields'].find(field => field.Name === "U_tipoOpT12").Code,
                        U_BPP_OPER: expense['ExtraFields'].find(field => field.Name === "Operación Exonerada o Inafecta 2").Code,
                        U_CL_PRE_CUENTA: expense['ExtraFields'].find(field => field.Name === "Partida Presupuestaria").Code,
                        WarehouseCode: expense['ExtraFields'].find(field => field.Name === "WarehouseCode").Code,
                        WTLiable: expense['ExtraFields'].find(field => field.Name === "WtLiable").Code
                      }
                    ],
                    U_BPP_MDTD: expense['ExtraFields'].find(field => field.Name === "Tipo de Documento Sustentado").Code,
                    U_BPV_SERI: serie+"-"+expense['ExtraFields'].find(field => field.Name === "Tipo de Documento Sustentado").Code,      
                    U_BPV_NCON2: correlativo, 
                    U_BPP_MDSD: serie,      
                    U_BPP_MDCD: correlativo,
                    U_VS_AFEDET: expense['ExtraFields'].find(field => field.Name === "U_VS_AFEDET").Code,
                    U_NUMCC: report['FundId'],
                    U_INFORME: report['ReportNumber']
                   
                  }})
                }

                          let factura = facturaProveedor[0]

                          await this.konvexService.createInvoices(factura)
  
            }

            //Si el grupo de la categoría es documento no sustenado, entonces creamos en SAP un "pagos efectuados" 

            if (groupCategory == "Doc. NO Sustentado"){
      
              let pagoEfectuadoEntry: pagoEfectuadoEntry[] = []

              const fechaContabilizacion = expense['ExtraFields'].find(field => field.Name === "Fecha de Contabilización")?.Value;
              const docDateFinal = (fechaContabilizacion && fechaContabilizacion.trim() !== "") ? fechaContabilizacion : expense['IssueDate'];
            
            
  
              pagoEfectuadoEntry.push(

                {
                  sap: {
                    DocType: expense['ExtraFields'].find(field => field.Name === "DocType").Code,
                    DocDate: docDateFinal,
                    CardName: report['ExtraFields'].find(field => field.Name === "Empleado").Value,
                    DocCurrency: expense['Currency'] = expense['Currency'] === 'PEN' ? 'SOL' : expense['Currency'],
                    CashAccount: report['ExtraFields'].find(field => field.Name === "Cuenta Contable de Caja Chica").Code,
                    TransferDate: expense['IssueDate'],
                    CashSum: expense['Total'],
                    Remarks: expense['Note'],
                    JournalRemarks: report['ExtraFields'].find(field => field.Name === "Empleado").Value,
                    TaxDate: expense['IssueDate'],
                    ProjectCode: expense['ExtraFields'].find(field => field.Name === "Proyecto").Code,
                    U_BPP_EFEC: report['ExtraFields'].find(field => field.Name === "U_BPP_EFECT").Code,
                    U_VS_PAGFAC: report['ExtraFields'].find(field => field.Name === "U_VS_PAGFAC").Code,
                    U_CLASEOP: report['ExtraFields'].find(field => field.Name === "U_CLASEOP_GASTO_CC").Code,
                    U_NROOP: report['FundId'],
                    U_NRODOCOP: expense['ExtraFields'].find(field => field.Name === "Número de Documento").Value,
                    U_INFORME: report['ReportNumber'],
                    PaymentAccounts: [
                      {
                        AccountCode: expense['CategoryCode'],
                        SumPaid: expense['Total'],
                        Decription: expense['Note'],
                        ProjectCode: expense['ExtraFields'].find(field => field.Name === "Proyecto").Code,
                        ProfitCenter: expense['ExtraFields'].find(field => field.Name === "CECO 1 - Modelo de Negocio").Code,
                        ProfitCenter2: expense['ExtraFields'].find(field => field.Name === "CECO 2 - Unidades").Code,
                        ProfitCenter3: expense['ExtraFields'].find(field => field.Name === "CECO 3 - Área").Code,
                        ProfitCenter4: expense['ExtraFields'].find(field => field.Name === "CECO 4 - Labores").Code,
                        ProfitCenter5: expense['ExtraFields'].find(field => field.Name === "CECO 5 - Equipos").Code,
                        U_BPP_CTAD: expense['CategoryCode'],
                        U_BPP_IDEMP: report['ExtraFields'].find(field => field.Name === "Empleado").Code,
                        U_NROER: report['FundId'],
                        U_NRODOCER: report['FundId']
                
                      }
                    ]
                         }
 });
   
            let pago = pagoEfectuadoEntry[0]

            await this.konvexService.createPayments(pago)
  
            }

        }



      
  return 'Sincronización finalizada' ;

  //Si hay un error se captura para dejar el log en el historial del informe
    } catch (error:any){

      const errorMessage = error instanceof Error ? error.message : String(error);
      return error

    };


}

async entregaRendir(dateSince: Date, reportId: string) {
    try{

    let informesConsultados: ExpenseReport[] = await this.findAll(dateSince, reportId)
    var report = informesConsultados;

    //Iteramos los gastos del informe ya que según el grupo de la categoría se decide el envío a SAP
    //en la entrega a rendir se contabilizan devoluciones (Devolución), doc sustentados y doc no sustentados
    //Si es una devolución se envía un pago recibido
    //Si es una doc sustentado se envía una factura proveedores
    //Si es un doc no sustentado se envía un pago efectuado


    var expenses = await this.findExpenses(dateSince, report['Id']);

  

    for (var expense of expenses['Expenses']) {
       
            await new Promise(resolve => setTimeout(resolve, 20000))

            //Busca la categoría del gasto para obtener el grupo
            //con el grupo se decide la forma en como se creará el asiento en SAP

            var groupCategory = await expense.CategoryGroup;
        
            //Si el grupo de la categoría es devolución entonces creamos en SAP un "Pago recibido"

            if (groupCategory == "Devolución"){

            
              let devolucionEntry: devolucionEntry[] = [];

              const fechaContabilizacion = expense['ExtraFields'].find(field => field.Name === "Fecha de Contabilización")?.Value;
              const docDateFinal = (fechaContabilizacion && fechaContabilizacion.trim() !== "") ? fechaContabilizacion : expense['IssueDate'];

              devolucionEntry.push(
                {
                  sap: {
                  DocNum: expense['ExtraFields'].find(field => field.Name === "Número de Documento").Value,
                  DocType: expense['ExtraFields'].find(field => field.Name === "DocType").Value,
                  DocDate: docDateFinal,
                  DocCurrency: expense['Currency'] = expense['Currency'] === 'PEN' ? 'SOL' : expense['Currency'],
                  TransferAccount: expense['ExtraFields'].find(field => field.Name === "Cuenta Bancaria de Devolución").Code,
                  TransferSum: expense['Total'],
                  TransferReference: expense['ExtraFields'].find(field => field.Name === "Número de Documento").Value,
                  TransferDate: expense['IssueDate'],
                  Remarks: expense['Note'],
                  JournalRemarks: expense['Note'],
                  TaxDate: expense['IssueDate'],
                  ProjectCode: expense['ExtraFields'].find(field => field.Name === "Proyecto").Code,
                  DueDate: expense['IssueDate'],
                  U_BPP_TRAN: report['ExtraFields'].find(field => field.Name === "U_BPP_TRAN").Code,
                  U_VS_PAGFAC: report['ExtraFields'].find(field => field.Name === "U_VS_PAGFAC").Code,
                  U_CLASEOP: report['ExtraFields'].find(field => field.Name === "U_CLASEOP_DEV").Code,
                  U_NROOP: report['FundId'],
                  U_NRODOCOP: report['FundId'],
                  U_INFORME: report['ReportNumber'],
                  PaymentAccounts: [
                    {
                      LineNum: "0",
                      AccountCode: expense['ExtraFields'].find(field => field.Name === "Cuenta Contable de Rendición").Code,
                      SumPaid: expense['Total'],
                      Decription: expense['Note'],
                      ProjectCode: expense['ExtraFields'].find(field => field.Name === "Proyecto").Code,
                      ProfitCenter: expense['ExtraFields'].find(field => field.Name === "CECO 1 - Modelo de Negocio").Code,
                      ProfitCenter2: expense['ExtraFields'].find(field => field.Name === "CECO 2 - Unidades").Code,
                      ProfitCenter3: expense['ExtraFields'].find(field => field.Name === "CECO 3 - Área").Code,
                      ProfitCenter4: expense['ExtraFields'].find(field => field.Name === "CECO 4 - Labores").Code,
                      ProfitCenter5: expense['ExtraFields'].find(field => field.Name === "CECO 5 - Equipos").Code,
                      U_BPP_IDEMP: report['ExtraFields'].find(field => field.Name === "Empleado").Code,
                      U_NROER: report['FundId'],
                      U_NRODOCER: report['FundId'],
                      
                    }
                  ]
                }
              }
              )

        
              let devoluciones = devolucionEntry[0].sap

              await this.konvexService.createInPayments(devoluciones)
  
            }

            //Si el grupo de la categoría es documento sustenado, entonces creamos en SAP un "factura de proveedores" 

            if (groupCategory == "Doc. Sustentados"){
             

              let facturaProveedor: facturaProveedores[] = [];
 
              const fechaContabilizacion = expense['ExtraFields'].find(field => field.Name === "Fecha de Contabilización")?.Value;
              const docDateFinal = (fechaContabilizacion && fechaContabilizacion.trim() !== "") ? fechaContabilizacion : expense['IssueDate'];
              const numDoc = expense['ExtraFields'].find(field => field.Name === "Número de Documento").Value;
              const partes = numDoc.split('-');
              const serie = partes[0];
              const correlativo = Number(partes[1]).toString();
              const total2 = expense['ExtraFields'].find(field => field.Name === "Monto Total 2").Value;
         

              if (total2=== "") {
               facturaProveedor.push(
                {
                  sap: {
                    DocType: expense['ExtraFields'].find(field => field.Name === "dDocument_Items").Code,
                    DocDate: docDateFinal,
                    TaxDate: expense['IssueDate'],
                    Project: expense['ExtraFields'].find(field => field.Name === "Proyecto").Code,
                    CardCode: expense['ExtraFields'].find(field => field.Name === "Código de Proveedor").Code+expense['ExtraFields'].find(field => field.Name === "Ruc de Proveedor").Value,//"PL20601430470",
                    DocCurrency: expense['Currency'] = expense['Currency'] === 'PEN' ? 'SOL' : expense['Currency'],
                    DocTotal: expense['Total'],
                    Comments: expense['Note'],
                    NumAtCard: expense['ExtraFields'].find(field => field.Name === "Tipo de Documento Sustentado").Code+serie+"-"+correlativo, 
                    DocumentLines: [
                      {
                        ParentKey: serie+"-"+correlativo,
                        LineNum: "0",
                        ItemCode: expense['CategoryCode'],
                        ItemDescription: expense['Note'],
                        PriceAfterVAT: expense['ExtraFields'].find(field => field.Name === "Monto Total 1").Value,
                        TaxOnly: expense['ExtraFields'].find(field => field.Name === "TaxOnly").Code,
                        TaxCode: expense['ExtraFields'].find(field => field.Name === "Tipo de Impuesto 1").Code,
                        TaxType: expense['ExtraFields'].find(field => field.Name === "TaxType").Code,
                        FreeText: expense['Note'],
                        MeasureUnit: expense['ExtraFields'].find(field => field.Name === "Servicio/Producto").Code,
                        TaxLiable: expense['ExtraFields'].find(field => field.Name === "TaxLiable").Code,
                        CostingCode: expense['ExtraFields'].find(field => field.Name === "CECO 1 - Modelo de Negocio").Code,
                        ProjectCode: expense['ExtraFields'].find(field => field.Name === "Proyecto").Code,
                        CostingCode2: expense['ExtraFields'].find(field => field.Name === "CECO 2 - Unidades").Code,
                        CostingCode3: expense['ExtraFields'].find(field => field.Name === "CECO 3 - Área").Code,
                        CostingCode4: expense['ExtraFields'].find(field => field.Name === "CECO 4 - Labores").Code,
                        CostingCode5: expense['ExtraFields'].find(field => field.Name === "CECO 5 - Equipos").Code,
                        U_BPP_CTAD: expense['CategoryGroupCode'],
                        U_tipoOpT12: expense['ExtraFields'].find(field => field.Name === "U_tipoOpT12").Code,
                        U_BPP_OPER: expense['ExtraFields'].find(field => field.Name === "Operación Exonerada o Inafecta 1").Code,
                        U_CL_PRE_CUENTA: expense['ExtraFields'].find(field => field.Name === "Partida Presupuestaria").Code,
                        WarehouseCode: expense['ExtraFields'].find(field => field.Name === "WarehouseCode").Code,
                        WTLiable: expense['ExtraFields'].find(field => field.Name === "WtLiable").Code
                      }
                    ],
                    U_BPP_MDTD: expense['ExtraFields'].find(field => field.Name === "Tipo de Documento Sustentado").Code,
                    U_BPV_SERI: serie+"-"+expense['ExtraFields'].find(field => field.Name === "Tipo de Documento Sustentado").Code,      
                    U_BPV_NCON2: correlativo, 
                    U_BPP_MDSD: serie,      
                    U_BPP_MDCD: correlativo,
                    U_VS_AFEDET: expense['ExtraFields'].find(field => field.Name === "U_VS_AFEDET").Code,
                    U_NUMER: report['FundId'],
                    U_INFORME: report['ReportNumber']
                   
                  }})

              }

              else {

               facturaProveedor.push(
                {
                  sap: {
                    DocType: expense['ExtraFields'].find(field => field.Name === "dDocument_Items").Code,
                    DocDate: docDateFinal,
                    TaxDate: expense['IssueDate'],
                    Project: expense['ExtraFields'].find(field => field.Name === "Proyecto").Code,
                    CardCode: expense['ExtraFields'].find(field => field.Name === "Código de Proveedor").Code+expense['ExtraFields'].find(field => field.Name === "Ruc de Proveedor").Value,
                    DocCurrency: expense['Currency'] = expense['Currency'] === 'PEN' ? 'SOL' : expense['Currency'],
                    DocTotal: expense['Total'],
                    Comments: expense['Note'],
                    NumAtCard: expense['ExtraFields'].find(field => field.Name === "Tipo de Documento Sustentado").Code+serie+"-"+correlativo, 
                    DocumentLines: [
                   
                      {
                        ParentKey: expense['ExtraFields'].find(field => field.Name === "Número de Documento").Value,
                        LineNum: "0",
                        ItemCode: expense['CategoryCode'],
                        ItemDescription: expense['Note'],
                        PriceAfterVAT: expense['ExtraFields'].find(field => field.Name === "Monto Total 1").Value,
                        TaxOnly: expense['ExtraFields'].find(field => field.Name === "TaxOnly").Code,
                        TaxCode: expense['ExtraFields'].find(field => field.Name === "Tipo de Impuesto 1").Code,
                        TaxType: expense['ExtraFields'].find(field => field.Name === "TaxType").Code,
                        FreeText: expense['Note'],
                        MeasureUnit: expense['ExtraFields'].find(field => field.Name === "Servicio/Producto").Code,
                        TaxLiable: expense['ExtraFields'].find(field => field.Name === "TaxLiable").Code,
                        CostingCode: expense['ExtraFields'].find(field => field.Name === "CECO 1 - Modelo de Negocio").Code,
                        ProjectCode: expense['ExtraFields'].find(field => field.Name === "Proyecto").Code,
                        CostingCode2: expense['ExtraFields'].find(field => field.Name === "CECO 2 - Unidades").Code,
                        CostingCode3: expense['ExtraFields'].find(field => field.Name === "CECO 3 - Área").Code,
                        CostingCode4: expense['ExtraFields'].find(field => field.Name === "CECO 4 - Labores").Code,
                        CostingCode5: expense['ExtraFields'].find(field => field.Name === "CECO 5 - Equipos").Code,
                        U_BPP_CTAD: expense['CategoryGroupCode'],
                        U_tipoOpT12: expense['ExtraFields'].find(field => field.Name === "U_tipoOpT12").Code,
                        U_BPP_OPER: expense['ExtraFields'].find(field => field.Name === "Operación Exonerada o Inafecta 1").Code,
                        U_CL_PRE_CUENTA: expense['ExtraFields'].find(field => field.Name === "Partida Presupuestaria").Code,
                        WarehouseCode: expense['ExtraFields'].find(field => field.Name === "WarehouseCode").Code,
                        WTLiable: expense['ExtraFields'].find(field => field.Name === "WtLiable").Code
                      },
                      {
                        ParentKey: expense['ExtraFields'].find(field => field.Name === "Número de Documento").Value,
                        LineNum: "1",
                        ItemCode: expense['CategoryCode'],
                        ItemDescription: expense['Note'],
                        PriceAfterVAT: expense['ExtraFields'].find(field => field.Name === "Monto Total 2").Value,
                        TaxOnly: expense['ExtraFields'].find(field => field.Name === "TaxOnly").Code,
                        TaxCode: expense['ExtraFields'].find(field => field.Name === "Tipo de Impuesto 2").Code,
                        TaxType: expense['ExtraFields'].find(field => field.Name === "TaxType").Code,
                        FreeText: expense['Note'],
                        MeasureUnit: expense['ExtraFields'].find(field => field.Name === "Servicio/Producto").Code,
                        TaxLiable: expense['ExtraFields'].find(field => field.Name === "TaxLiable").Code,
                        CostingCode: expense['ExtraFields'].find(field => field.Name === "CECO 1 - Modelo de Negocio").Code,
                        ProjectCode: expense['ExtraFields'].find(field => field.Name === "Proyecto").Code,
                        CostingCode2: expense['ExtraFields'].find(field => field.Name === "CECO 2 - Unidades").Code,
                        CostingCode3: expense['ExtraFields'].find(field => field.Name === "CECO 3 - Área").Code,
                        CostingCode4: expense['ExtraFields'].find(field => field.Name === "CECO 4 - Labores").Code,
                        CostingCode5: expense['ExtraFields'].find(field => field.Name === "CECO 5 - Equipos").Code,
                        U_BPP_CTAD: expense['CategoryGroupCode'],
                        U_tipoOpT12: expense['ExtraFields'].find(field => field.Name === "U_tipoOpT12").Code,
                        U_BPP_OPER: expense['ExtraFields'].find(field => field.Name === "Operación Exonerada o Inafecta 2").Code,
                        U_CL_PRE_CUENTA: expense['ExtraFields'].find(field => field.Name === "Partida Presupuestaria").Code,
                        WarehouseCode: expense['ExtraFields'].find(field => field.Name === "WarehouseCode").Code,
                        WTLiable: expense['ExtraFields'].find(field => field.Name === "WtLiable").Code
                      }
                    ],
                    U_BPP_MDTD: expense['ExtraFields'].find(field => field.Name === "Tipo de Documento Sustentado").Code,
                    U_BPV_SERI: serie+"-"+expense['ExtraFields'].find(field => field.Name === "Tipo de Documento Sustentado").Code,      
                    U_BPV_NCON2: correlativo, 
                    U_BPP_MDSD: serie,      
                    U_BPP_MDCD: correlativo,
                    U_VS_AFEDET: expense['ExtraFields'].find(field => field.Name === "U_VS_AFEDET").Code,
                    U_NUMER: report['FundId'],
                    U_INFORME: report['ReportNumber']
                   
                  }})
                }


      
                          let factura = facturaProveedor[0]

                          await this.konvexService.createInvoices(factura)

  
            }

            //Si el grupo de la categoría es documento no sustenado, entonces creamos en SAP un "pagos efectuados" 

            if (groupCategory == "Doc. NO Sustentado"){
          
              let pagoEfectuadoEntry: pagoEfectuadoEntry[] = []

              const fechaContabilizacion = expense['ExtraFields'].find(field => field.Name === "Fecha de Contabilización")?.Value;
              const docDateFinal = (fechaContabilizacion && fechaContabilizacion.trim() !== "") ? fechaContabilizacion : expense['IssueDate'];
            
            
  
              pagoEfectuadoEntry.push(

                {
                  sap: {
                    DocType: expense['ExtraFields'].find(field => field.Name === "DocType").Code,
                    DocDate: docDateFinal,
                    CardName: report['ExtraFields'].find(field => field.Name === "Empleado").Value,
                    DocCurrency: expense['Currency'] = expense['Currency'] === 'PEN' ? 'SOL' : expense['Currency'],
                    CashAccount: report['ExtraFields'].find(field => field.Name === "Cuenta Contable de Rendición").Code,
                    TransferDate: expense['IssueDate'],
                    CashSum: expense['Total'],
                    Remarks: expense['Note'],
                    JournalRemarks: report['ExtraFields'].find(field => field.Name === "Empleado").Value,
                    TaxDate: expense['IssueDate'],
                    ProjectCode: expense['ExtraFields'].find(field => field.Name === "Proyecto").Code,
                    U_BPP_EFEC: report['ExtraFields'].find(field => field.Name === "U_BPP_EFECT").Code,
                    U_VS_PAGFAC: report['ExtraFields'].find(field => field.Name === "U_VS_PAGFAC").Code,
                    U_CLASEOP: report['ExtraFields'].find(field => field.Name === "U_CLASEOP").Code,
                    U_NROOP: report['FundId'],
                    U_NRODOCOP: expense['ExtraFields'].find(field => field.Name === "Número de Documento").Value,
                    U_INFORME: report['ReportNumber'],
                    PaymentAccounts: [
                      {
                        AccountCode: expense['CategoryCode'],
                        SumPaid: expense['Total'],
                        Decription: expense['Note'],
                        ProjectCode: expense['ExtraFields'].find(field => field.Name === "Proyecto").Code,
                        ProfitCenter: expense['ExtraFields'].find(field => field.Name === "CECO 1 - Modelo de Negocio").Code,
                        ProfitCenter2: expense['ExtraFields'].find(field => field.Name === "CECO 2 - Unidades").Code,
                        ProfitCenter3: expense['ExtraFields'].find(field => field.Name === "CECO 3 - Área").Code,
                        ProfitCenter4: expense['ExtraFields'].find(field => field.Name === "CECO 4 - Labores").Code,
                        ProfitCenter5: expense['ExtraFields'].find(field => field.Name === "CECO 5 - Equipos").Code,
                        U_BPP_CTAD: expense['CategoryCode'],
                        U_BPP_IDEMP: report['ExtraFields'].find(field => field.Name === "Empleado").Code,
                        U_NROER: report['FundId'],
                        U_NRODOCER: report['FundId']
                
                      }
                    ]
                         }
 });
       
            let pago = pagoEfectuadoEntry[0]

            await this.konvexService.createPayments(pago)
  
            }

        }



      
  return 'Sincronización finalizada' ;

 
    } catch (error:any){

      const errorMessage = error instanceof Error ? error.message : String(error);
   
      return error

    };


}

//Esta función busca en rindegastos los reportes por id
  async findAll(dateSince: Date, reportId: string): Promise<ExpenseReport[]> {
    try{
        const config: AxiosRequestConfig = {
          method: 'get',
          maxBodyLength: Infinity,
          //Solo se consultan informes cerrados que no esten integrados
          url: 'https://api.rindegastos.com/v1/getExpenseReport?Id='+reportId,
          headers: {
            'Authorization': 'Bearer '+ process.env.RG_APIKEY,
            'Content-Type': 'application/json'
          }
        }

        const resp = await axios.request<ExpenseReport[]>(config)
        return resp.data;

      
    } catch (error: any) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.log("hola, ocurrió un error al obtener los informes en Rindegastos: " + errorMessage )

      return error
    }

}

//Esta función obtiene el detalle de los gastos asociados a los reportes consultados
  async findExpenses(dateSince: Date, reportID: string){
    try{

     const config: AxiosRequestConfig = {
        method: 'get',
        maxBodyLength: Infinity,
        //Se consultan solo gastos aprobados
        url: 'https://api.rindegastos.com/v1/getExpenses?Status=1&ReportId='+reportID+'&Since='+"1900-01-01"+'&IntegrationStatus=0',
        headers: {
          'Authorization': 'Bearer '+ process.env.RG_APIKEY,
          'Content-Type': 'application/json'
        }
      }
  
      const resp = await axios.request<CreateExpense[]>(config)
      return resp.data;

    }catch (error: any){
        const errorMessage = error instanceof Error ? error.message : String(error);

      return error

    }


}


}


