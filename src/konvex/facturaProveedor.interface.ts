export interface facturaProveedores {


    sap: {
        DocType: string,
        DocDate: string,
        TaxDate: string,
        Project: string,
        CardCode: string,
        DocCurrency: string,
        DocTotal: string, 
        Comments: string,
        NumAtCard: string, 
        DocumentLines?: 
            {
                ParentKey?: string,
                LineNum?: string,
                ItemCode?: string,
                ItemDescription?: string,
                PriceAfterVAT?: string,
                TaxOnly?: string,
                TaxCode?: string,
                TaxType?: string,
                FreeText?: string,
                TaxLiable?: string,
                CostingCode?: string,
                WTLiable?: string,
                MeasureUnit?: string,
                ProjectCode?: string,
                CostingCode2?: string,
                CostingCode3?: string,
                CostingCode4?: string,
                CostingCode5?: string,
                U_BPP_CTAD?: string,
                U_tipoOpT12?: string,
                U_BPP_OPER?: string,
                U_CL_PRE_CUENTA?: string,
                WarehouseCode?: string
            } []
        ,
        U_BPP_MDTD: string,        
        U_BPV_SERI: string,      
        U_BPV_NCON2: string, 
        U_BPP_MDSD: string,      
        U_BPP_MDCD: string,
        U_VS_AFEDET: string,
        U_NUMER?: string,
        U_NUMCC?: string,
        U_INFORME?: string
    }
}
