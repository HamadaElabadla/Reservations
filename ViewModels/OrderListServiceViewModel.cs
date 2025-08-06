using Reservations.Models;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Reservations.ViewModels
{
    public class OrderListServiceViewModel :OrderListItemViewModel
    {
        public int? CustomerId { get; set; }
        public DayOfWeek DayOfWeek { get; set; }
        //public string? Hour { get; set; } = DateTime.Now.Hour.ToString();

        [DisplayFormat(ApplyFormatInEditMode = true)]
        public DateTime ReservationDate { get; set; }
        public bool IsReserve { get; set; } = false;
        public int Services { get; set; }
        public int ServiceId { get; set; }
        public string? ServiceName { get; set; }
        public List<string> ItemQuantity { get; set; }
        public string? PaymentMethod { get; set; }

    }

}
