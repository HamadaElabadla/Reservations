using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace Reservations.Models
{
    public abstract class OrderListBase
    {
        [Key]
        public int Id { get; set; }
        [Required(ErrorMessage = "Required")]

        [DataType(DataType.Date)]
        [DisplayFormat(DataFormatString = "{0:yyyy-MM-dd}", ApplyFormatInEditMode = true)]
        public DateTime DateAdded { get; set; } = DateTime.Now;
        public string Description { get; set; }
        public int Quantity { get; set; } = 1;

        [Display(Name = "Price")]
        [Column(TypeName = "money")]
        public decimal Price { get; set; }

        private decimal _discountPercentage;
        [Display(Name = "Disc %")]
        [Column(TypeName = "decimal(18,4)")]
        [NotMapped]
        public decimal DiscountPercentage
        {
            get
            {
                if (_discountPercentage < 1)
                    return _discountPercentage;
                else
                    return _discountPercentage / 100;
            }
            set
            {
                _discountPercentage = value;
            }
        }

        [Column(TypeName = "money")]
        [NotMapped]
        public decimal DiscountAmount
        {
            get
            {
                return DiscountPercentage * Price;
            }
        }


        [Column(TypeName = "decimal(18,4)")]
        [NotMapped]
        public decimal Total
        {
            get
            {
                return (Price - DiscountAmount) * Quantity;
            }
        }

        public bool? IsBookedOnline { get; set; } = false;
        public DateTime? ConfirmedDate { get; set; } = null;
        public DateTime? CanceledDate { get; set; } = null;

        public ReservationStatus Status
        {
            get
            {
                if (ConfirmedDate is null && CanceledDate is null)
                {
                    return ReservationStatus.Pending;
                }
                else if (CanceledDate is not null)
                {
                    return ReservationStatus.Canceled;
                }
                else if (ConfirmedDate is not null)
                {
                    return ReservationStatus.Confirmed;
                }
                else
                {
                    return ReservationStatus.Canceled;
                }
            }
        }
    }

    public enum ReservationStatus
    {
        Pending = 0,
        Canceled,
        Confirmed
    }
}
