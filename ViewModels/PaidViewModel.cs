namespace Reservations.ViewModels
{
    public class PaidViewModel
    {
        
        public int InvoiceId { get; set; }
        public decimal AmountPaid { get; set; }
        public string PaymentMethod { get; set; }
        public DateTime PaymentDate { get; set; }
        public string Notes { get; set; }
    }
}
