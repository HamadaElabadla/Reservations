using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;
using System.Diagnostics.Metrics;

namespace Reservations.Models
{
    public class Customer
    {
        [Key]
        public int Id { get; set; }

        [Required(ErrorMessage = "Required")]
        public string Name { get; set; }
        public string? Address { get; set; }
        public string? JobTitle { get; set; }
        public string? Preferences { get; set; }

        //[EmailAddress(ErrorMessage = "InvalidEmailError", ErrorMessageResourceType = typeof(DataAnnotations))]
        public string? Email { get; set; } = " ";
        [Phone(ErrorMessage = "InvalidPhoneNumberError")]
        public string? Phone { get; set; }
        [DataType(DataType.Date)]
        [DisplayFormat(DataFormatString = "{0:yyyy-MM-dd}", ApplyFormatInEditMode = true)]
        public DateTime DateAdded { get; set; } = DateTime.Now;
        public List<Invoice> Invoices { get; set; }
        public List<OrderListService> Orders { get; set; }
        /// <summary>
        /// تاريح ميلاد العضو، إذا كان 1900 يعني فارغ، وضعناها قيمة افتراضية علشان الموديل لا يقبل فارغ في إرساله
        /// </summary>
        private DateTime? _birthDay;

        /// <summary>
        /// تاريح ميلاد العضو، إذا كان 1900 يعني فارغ، وضعناها قيمة افتراضية علشان الموديل لا يقبل فارغ في إرساله
        /// </summary>
        public DateTime? BirthDay
        {
            get
            {
                if (_birthDay.HasValue)
                {
                    if (_birthDay.Value.Year == 1900)
                    {
                        return null;
                    }
                    else
                        return _birthDay.Value;
                }
                return _birthDay;
            }
            set
            {
                _birthDay = value;
            }
        }

        public Customer()
        {
            Invoices = new List<Invoice>();
        }
    }
}
