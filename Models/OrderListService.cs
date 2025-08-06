using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace Reservations.Models
{
    public class OrderListService
    {
        [Key]
        public int Id { get; set; }
        public int? CustomerId { get; set; }
        [ForeignKey("CustomerId")]
        public virtual Customer? Customer { get; set; }
        public DayOfWeek DayOfWeek { get; set; }
        [Required(ErrorMessage = "Required")]
        //public string Hour { get; set; }
        public bool IsReserve { get; set; }

        [DataType(DataType.Date)]
        public DateTime ReservationDate { get; set; }

        public virtual ICollection<OrderListItem>? Items { get; set; }
        public virtual Invoice Invoice { get; set; }
    }

}
