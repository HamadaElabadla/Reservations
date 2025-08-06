using Microsoft.AspNetCore.Mvc.ModelBinding.Binders;
using Microsoft.AspNetCore.Mvc;
using System.ComponentModel.DataAnnotations.Schema;
using Reservations.Models;
using DecimalModelBinder = Reservations.Models.DecimalModelBinder;

namespace Reservations.ViewModels
{
    public class OrderListItemViewModel : OrderListItemBaseViewModel
    {
        public int ItemId { get; set; }
        public int? InvoiceId { get; set; }
        public Invoice? Invoice { get; set; }

        [Column(TypeName = "decimal(18,4)")]
        [ModelBinder(BinderType = typeof(DecimalModelBinder))] 
        public decimal DiscountPercentage { get; set; } = 0;



    }
}
