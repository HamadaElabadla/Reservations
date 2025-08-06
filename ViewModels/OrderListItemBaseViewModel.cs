using Microsoft.AspNetCore.Mvc.ModelBinding.Binders;
using Microsoft.AspNetCore.Mvc;
using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace Reservations.ViewModels
{
    public class OrderListItemBaseViewModel
    {
        public int? Id { get; set; }

        [DisplayFormat(DataFormatString = "{0:yyyy-MM-dd}", ApplyFormatInEditMode = true)]
        public DateTime DateAdded { get; set; } = DateTime.Now;
        public string? Description { get; set; } = "";
        public int Quantity { get; set; } = 1;

        [Column(TypeName = "money")]
        [ModelBinder(BinderType = typeof(DecimalModelBinder))] public decimal Price { get; set; } = 0;
        [ModelBinder(BinderType = typeof(DecimalModelBinder))] public decimal Total { get; set; } = 0;

        public bool IsBookedOnline { get; set; } = false;
        public DateTime? ConfirmedDate { get; set; } = null;


    }

}
