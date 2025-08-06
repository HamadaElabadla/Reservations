using System.ComponentModel.DataAnnotations.Schema;

namespace Reservations.Models
{
    public class OrderListItem : OrderListItemBase
    {
        public int? ItemServiceId { get; set; }

        [ForeignKey("ItemServiceId")]
        public virtual ItemService? Service { get; set; }
        public int? OrderListServiceId { get; set; }
        [ForeignKey("OrderListServiceId")]
        public virtual OrderListService OrderListService { get; set; }
        public DateTime ReservationDate { get; set; }
    }
}