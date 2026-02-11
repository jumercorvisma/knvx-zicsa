export interface pagoEfectuadoEntry {
    
    sap: {
        DocType: string;
        DocDate: string;
        CardName: string;
        DocCurrency: string;
        CashAccount: string;
        TransferDate: string;
        CashSum: string;
        Remarks: string;
        JournalRemarks: string;
        TaxDate: string;
        ProjectCode: string;
        DueDate?: string;
        U_BPP_EFEC: string;
        U_VS_PAGFAC: string;
        U_CLASEOP: string;
        U_NROOP: string;
        U_NRODOCOP: string;
        U_INFORME: string;
        PaymentAccounts: [
            {

                AccountCode: string;
                SumPaid: string;
                Decription: string;
                ProjectCode: string;
                ProfitCenter: string;
                ProfitCenter2: string;
                ProfitCenter3: string;
                ProfitCenter4: string;
                ProfitCenter5: string;
                U_BPP_CTAD: string;
                U_BPP_IDEMP: string;
                U_NROER: string;
                U_NRODOCER: string
                
            }
        ]
    }
 }