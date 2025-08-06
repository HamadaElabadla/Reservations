using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace Reservations.Models
{
    public class ItemService
    {
        [Key]
        public int Id { get; set; }
        [Required(ErrorMessage = "Required")]
        public string ArabicName { get; set; }

        [Required(ErrorMessage = "Required")]
        public string EnglishName { get; set; }

        [NotMapped]
        public string Name
        {
            get
            {
                System.Globalization.CultureInfo uiCultureInfo = System.Threading.Thread.CurrentThread.CurrentUICulture;

                if (uiCultureInfo.ToString() == "ar")
                    return ArabicName;
                else
                    return EnglishName;
            }
        }

        [Required(ErrorMessage = "Required")]

        [Column(TypeName = "money")]
        public decimal Price { get; set; }


        [DataType(DataType.Date)]
        [DisplayFormat(DataFormatString = "{0:yyyy-MM-dd}", ApplyFormatInEditMode = true)]
        public DateTime DateAdded { get; set; } = DateTime.Now;
        public int LoyaltyPoints { get; set; } = 0;

        //public ICollection<OrderListService> Orders { get; set; }
        [Required]
        [Range(1, 480, ErrorMessage = "Duration must be between 1 and 480 minutes.")]
        public int Duration { get; set; } // duration in minutes
    }
}
