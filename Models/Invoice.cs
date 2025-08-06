using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace Reservations.Models
{
    public class Invoice
    {
        [Key]
        public int Id { get; set; }
        public int SalonInvoiceSequence { get; set; }

        [Required(ErrorMessage = "Required")]


        public string? Description { get; set; }

        public string? PaymentMethod { get; set; } = "Cash";

        [DataType(DataType.Date)]
        [DisplayFormat(DataFormatString = "{0:yyyy-MM-dd}", ApplyFormatInEditMode = true)] public DateTime DateAdded { get; set; } = DateTime.Now;
        [DataType(DataType.Date)]
        [DisplayFormat(DataFormatString = "{0:yyyy-MM-dd}", ApplyFormatInEditMode = true)] public DateTime UpdateDate { get; set; } = DateTime.Now;
        [Column(TypeName = "money")]
        public decimal Remain { get; set; }
        public decimal AmountPaid { get; set; }
        [DisplayFormat(DataFormatString = "{0:yyyy-MM-dd}", ApplyFormatInEditMode = true)]
        public DateTime? PaymentDate { get; set; }


        [Column(TypeName = "decimal(18,4)")]
        public decimal Discount { get; set; } = 0;
        public bool IsOpen { get; set; }

        [Display(Name = "Price")]
        [Column(TypeName = "money")]
        public decimal SubTotal { get; set; }


        private decimal _taxPercentage;
        [Display(Name = "Tax %")]
        [Column(TypeName = "decimal(18,4)")]
        public decimal TaxPercentage
        {
            get
            {
                if (_taxPercentage < 1)
                    return _taxPercentage;
                else
                    return _taxPercentage / 100;
            }
            set
            {
                _taxPercentage = value;
            }
        }
       
        public decimal Total => SubTotal + TaxAmount;
        public decimal TaxAmount => SubTotal * TaxPercentage;
        [InverseProperty("Invoice")] 
        public int OrderListServiceId { get; set; }
        [ForeignKey("OrderListServiceId")]
        public OrderListService? OrderListService { get; set; }


    }

}
