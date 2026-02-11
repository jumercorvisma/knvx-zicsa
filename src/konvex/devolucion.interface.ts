export interface devolucionEntry {   
    sap: {
        DocType: string;
        DocNum: string;
        DocDate: string;
        TransferAccount: string;
        TransferReference: string;
        DocCurrency: string;
        CashAccount?: string;
        TransferDate: string;
        TransferSum: string;
        Remarks: string;
        JournalRemarks: string;
        TaxDate: string;
        ProjectCode: string;
        DueDate: string;
        U_BPP_TRAN: string;
        U_VS_PAGFAC: string;
        U_CLASEOP: string;
        U_NROOP: string;
        U_NRODOCOP: string;
        U_INFORME: string;
        PaymentAccounts: [
            {
                      LineNum: string,
                      AccountCode: string,
                      SumPaid: string,
                      Decription: string,
                      ProjectCode: string,
                      ProfitCenter: string,
                      ProfitCenter2: string,
                      ProfitCenter3: string,
                      ProfitCenter4: string,
                      ProfitCenter5: string,
                      U_BPP_IDEMP: string,
                      U_NROER: string,
                      U_NRODOCER: string
                
                
            }
        ]
    }};