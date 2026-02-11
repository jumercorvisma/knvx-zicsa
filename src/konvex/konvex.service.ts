import { Injectable, Inject, forwardRef } from '@nestjs/common'
import axios, { AxiosRequestConfig } from 'axios'
import { Entries } from './entities/konvex_entries.entity'
import { CreateEntries } from './entities/konvex_entries_create.entity'
import { RindegastosService } from 'src/rindegastos/rindegastos.service'
import { HttpException, HttpStatus } from '@nestjs/common'
import { facturaProveedores } from './facturaProveedor.interface'
import { pagoEfectuadoEntry } from './pagoEfectuado.interface'
import { devolucionEntry } from './devolucion.interface'


@Injectable()
export class KonvexService {


  constructor (
    @Inject(forwardRef(() => RindegastosService)) private readonly rindegastosService: RindegastosService,
  ) {}



  async createInvoices(factura): Promise<facturaProveedores[]> { //type: string, comments: string, supplier: { id: string, name: string, identification: string}, items: [ {item_id: string, description: string, quantity: string, warehouse: string, sap: { ItemCode: string, ItemDescription: string, Quantity: string, PriceAfterVAT: string, Currency: string, WarehouseCode: string, AccountCode?: string, CostingCode: string, ProjectCode: string, TaxCode: string, TaxType: string, TaxLiable: string, FreeText: string, Text: string, CostingCode2: string, CostingCode3: string, CostingCode4: string, CostingCode5: string, U_tipoOpT12: string } } ], sap: { DocDate: string, DocDueDate?: string, TaxDate: string, CardCode: string, CardName: string, JournalMemo: string, NumAtCard: string, DocTotal: string, DocCurrency: string, Reference1: string, Reference2: string, Comments: string, Project: string, U_BPP_CDAD: string, U_BPP_MDCD: string, U_BPP_MDSD: string, U_VS_AFEDET: string, U_BPV_SERI: string, U_BPV_NCON2: string, U_NUMER: string, U_BPP_MDTD: string, U_NUMCC: string, DocumentLines: [ { ItemCode: string, ItemDescription: string, Quantity: string, PriceAfterVAT: string, Currency: string, WTLiable: string, TaxOnly: string, MeasureUnit: string, WarehouseCode: string, CostingCode: string, ProjectCode: string, TaxCode: string, TaxType: string, TaxLiable: string, FreeText: string, Text: string, CostingCode2: string, CostingCode3: string, CostingCode4: string, CostingCode5: string, U_BPP_CTAD: string, U_BPP_OPER: string, U_tipoOpT12: string, U_CL_PRE_CUENTA: string, due_date?: string } ]} 


    try {
        const config: AxiosRequestConfig = {

          method: 'post',
          maxBodyLength: Infinity,
          url: 'https://api.getkonvex.com/core/api/purchases/invoices',
          headers: {

            'X-Secret': process.env.X_SECRET,
            'x-software': process.env.X_SOFTWARE, 
            'x-testing': 'true', 
            'accept': 'application/json',
            'x-db': process.env.X_DB,
            'x-user': process.env.X_USER,
            'x-apikey': process.env.X_APIKEY,
            'x-url': process.env.X_URL
          },
          data: factura

        }

        const resp = await axios.request<facturaProveedores[]>(config)
     
        return resp.data


    } catch (error: any) {
   
      return error


    }

  }

  async createPayments(sap): Promise<pagoEfectuadoEntry[]>{//: {DocType: string; DocDate: string; CardName: string; DocCurrency: string; CashAccount: string; TransferDate: string; CashSum: string; Remarks: string; JournalRemarks: string; TaxDate: string; ProjectCode: string; DueDate: string; U_BPP_EFEC: string; U_VS_PAGFAC: string; U_CLASEOP: string; U_NROOP: string; U_NRODOCOP: string; PaymentAccounts: [ { AccountCode: string; SumPaid: string; Decription: string; ProjectCode: string; ProfitCenter: string; ProfitCenter2: string; ProfitCenter3: string; U_BPP_CTAD: string; U_BPP_IDEMP: string; U_NROER: string; U_NRODOCER: string }]}): Promise<pagoEfectuadoEntry[]> {


    try {
        const config: AxiosRequestConfig = {

          method: 'post',
          maxBodyLength: Infinity,
          url: 'https://api.getkonvex.com/core/api/payments',
          headers: {

            'X-Secret': process.env.X_SECRET,
            'x-software': process.env.X_SOFTWARE, 
            'x-testing': 'true', 
            'accept': 'application/json',
            'x-db': process.env.X_DB,
            'x-user': process.env.X_USER,
            'x-apikey': process.env.X_APIKEY,
            'x-url': process.env.X_URL
          },
          data: sap

        }

        const resp = await axios.request<pagoEfectuadoEntry[]>(config)
       
        return resp.data

        


    } catch (error: any) {

      return error


    }

  }

  async createInPayments(sap): Promise<devolucionEntry[]>{//sap: { DocType: string; DocDate: string; CardName: string; TransferAccount: string; TransferReference: string; DocCurrency: string; CashAccount: string; TransferDate: string; TransferSum: string; Remarks: string; JournalRemarks: string; TaxDate: string; ProjectCode: string; DueDate: string; U_BPP_TRAN: string; U_VS_PAGFAC: string; U_CLASEOP: string; U_NROOP: string; U_NRODOCOP: string; PaymentAccounts: [ { AccountCode: string; SumPaid: string; Decription: string; ProfitCenter: string; ProjectCode: string; ProfitCenter2: string; ProfitCenter3: string; ProfitCenter4: string; ProfitCenter5: string; U_BPP_CTAD: string; U_BPP_IDEMP: string; U_NROER: string; U_NRODOCER: string }]}): Promise<devolucionEntry[]> {

    
    try {
        const config: AxiosRequestConfig = {

          method: 'post',
          maxBodyLength: Infinity,
          url: 'https://api.getkonvex.com/core/api/payments/incoming-payments',
          headers: {

            'X-Secret': process.env.X_SECRET,
            'x-software': process.env.X_SOFTWARE, 
            'x-testing': 'true', 
            'accept': 'application/json',
            'x-db': process.env.X_DB,
            'x-user': process.env.X_USER,
            'x-apikey': process.env.X_APIKEY,
            'x-url': process.env.X_URL
          },
          data: { sap: {
                    DocType: sap.DocType,
                    DocDate: sap.DocDate,//expense['IssueDate'],
                    CardName: sap.CardName,//report['EmployeeName'],
                    TransferAccount: sap.TransferAccount, //preguntar
                    TransferReference: sap.TransferReference, //preguntar
                    DocCurrency: sap.DocCurrency, //expense.Currency,
                    CashAccount: sap.CashAccount, //preguntar
                    TransferDate: sap.TransferDate, //expense['IssueDate'], //preguntar
                    TransferSum: sap.TransferSum, //report['ReportTotalApproved'],
                    Remarks: sap.Remarks,//expense['Note'],
                    JournalRemarks: sap.JournalRemarks,//report['EmployeeName'],
                    TaxDate: sap.TaxDate, //expense['IssueDate'], //preguntar
                    ProjectCode: sap.ProjectCode, //expense['ExrtraFields'].find(field => field.Name === "Proyecto").Code,
                    DueDate: sap.DueDate, //expense['IssueDate'], //preguntar
                    U_BPP_TRAN: sap.U_BPP_TRAN, //report['ExrtraFields'].find(field => field.Name === "U_BPP_TRAN").Code,
                    U_VS_PAGFAC: sap.U_VS_PAGFAC, //report['ExrtraFields'].find(field => field.Name === "U_VS_PAGFAC").Code,
                    U_CLASEOP: sap.U_CLASEOP, //report['ExrtraFields'].find(field => field.Name === "U_CASEOP").Code,
                    U_NROOP: sap.U_NROOP, //preguntar
                    U_NRODOCOP: sap.U_NRODOCOP, //preguntar
                       PaymentAccounts: [
                        {
                          AccountCode: sap.PaymentAccounts[0].AccountCode, //preguntar
                          SumPaid: sap.PaymentAccounts[0].SumPaid,//report['ReportTotalApproved'],
                          Decription: sap.PaymentAccounts[0].Decription,//expense['Note'],
                          ProfitCenter: sap.PaymentAccounts[0].ProfitCenter, //expense['ExrtraFields'].find(field => field.Name === "CECO 1 - Modelo de Negocio").Code,
                          ProjectCode: sap.PaymentAccounts[0].ProjectCode,//expense['ExrtraFields'].find(field => field.Name === "Proyecto").Code,
                          ProfitCenter2: sap.PaymentAccounts[0].ProfitCenter2,//expense['ExrtraFields'].find(field => field.Name === "CECO 2 - Unidades").Code,
                          ProfitCenter3: sap.PaymentAccounts[0].ProfitCenter3,//expense['ExrtraFields'].find(field => field.Name === "CECO 3 - Area").Code,
                          ProfitCenter4: sap.PaymentAccounts[0].ProfitCenter4,//expense['ExrtraFields'].find(field => field.Name === "CECO 4 - Labores").Code,
                          ProfitCenter5: sap.PaymentAccounts[0].ProfitCenter5,//expense['ExrtraFields'].find(field => field.Name === "CECO 5 - Equipos").Code,
                          U_BPP_CTAD:  sap.PaymentAccounts[0].U_BPP_CTAD, //preguntar
                          U_BPP_IDEMP: sap.PaymentAccounts[0].U_BPP_IDEMP, //preguntar
                          U_NROER: sap.PaymentAccounts[0].U_NROER, //preguntar
                          U_NRODOCER: sap.PaymentAccounts[0].U_NRODOCER //preguntar
                        }
                      ]
                    }
                  }

        }

        const resp = await axios.request<devolucionEntry[]>(config)
       
        return resp.data


    } catch (error: any) {

 
      return error


    }

  }

}
