using System.Diagnostics;
using System.IO.Pipelines;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.EntityFrameworkCore;
using Reservations.Data;
using Reservations.Models;
using Reservations.ViewModels;

namespace Reservations.Controllers
{
    public class HomeController : Controller
    {
        private readonly ILogger<HomeController> _logger;
        private readonly ReservationContext _context;
        public HomeController(ILogger<HomeController> logger, ReservationContext context)
        {
            _logger = logger;
            _context = context;
        }

        public async Task<IActionResult> Index()
        {
            var ListReservations = await _context.OrderListServices
                .Include(x => x.Customer)
                .Include(x => x.Invoice)
                .Include(x => x.Items).ToListAsync();
            return View(ListReservations);
        }
        [HttpGet]
        public async Task<IActionResult> Create(int branchId, int customerid = 0)
        {
            // »Ì«‰«  «› —«÷Ì…
            var orderListService = new OrderListServiceViewModel
            {
                ReservationDate = DateTime.Now,
            };

            // „Õ«ﬂ«… „” Œœ„ „œÌ— (Ì„ﬂ‰ﬂ «· »œÌ· »Ì‰ «·„œÌ— Ê«·„ÊŸ›)
            bool isManager = true;

            if (isManager)
            {
                string sallonId = "sallon-123";
                ViewBag.BranchId = branchId;
                ViewBag.SallonId = sallonId;
                ViewBag.CustomerId = customerid;
                ViewBag.BranchName = "«·›—⁄ «·—∆Ì”Ì";
            }
            else
            {
                string sallonId = "sallon-456";
                int employeeId = 2;
                ViewBag.BranchId = branchId;
                ViewBag.BranchName = "›—⁄ «·„ÊŸ›";
            }
            ViewBag.Services = (await _context.ItemServices.ToListAsync()) ?? new List<ItemService>();
            ViewBag.Customers = new SelectList((await _context.Customers.ToListAsync()) ?? new List<Customer>(), "Id", "Name");
            return View(orderListService);
        }


        [HttpPost]
        public async Task<IActionResult> CreateSync([FromBody] OrderListServiceViewModel model)
        {
            if (!ModelState.IsValid || !model.CustomerId.HasValue || model.CustomerId.Value == 0 ||
                model.ItemQuantity == null || !model.ItemQuantity.Any())
            {
                return BadRequest(new { message = "»Ì«‰«  €Ì— ’«·Õ…" });
            }

            try
            {
                var beginReserv = model.ReservationDate;

                var duration = model.ItemQuantity
                    .Select(item => item.Split(","))
                    .Select(data => int.TryParse(data[0], out int id) ? _context.ItemServices.FirstOrDefault(s => s.Id == id)?.Duration ?? 15 : 15)
                    .Sum();

                var endReserv = beginReserv.AddMinutes(duration);

                var conflict = await _context.orderListItems
                    .AnyAsync(o =>
                        o.ReservationDate < endReserv &&
                        o.ReservationDate.AddMinutes(o.Service.Duration == 0 ? 15 : o.Service.Duration) > beginReserv
                    );

                if (conflict)
                {
                    return Conflict(new { message = $"«·Œœ„… „ÕÃÊ“… ›Ì Â–Â «·› —…" });
                }
                // «· Õﬁﬁ „‰ «· ÷«—» ·ﬂ· Œœ„… ›Ì «·ÕÃ“
                foreach (var item in model.ItemQuantity)
                {
                    string[] data = item.Split(",");
                    int idd = int.Parse(data[0]);
                    int quantity = int.Parse(data[1]);
                    decimal price = 0;

                    if (data.Length > 2)
                        decimal.TryParse(data[2], out price);

                }

                var order = new OrderListService
                {
                    DayOfWeek = model.DayOfWeek,
                    IsReserve = model.IsReserve,
                    Items = new List<OrderListItem>(),
                    CustomerId = model.CustomerId,
                    ReservationDate = model.ReservationDate
                };
                // ≈÷«›… «·⁄‰«’— («·Œœ„« ) ≈·Ï «·ÕÃ“
                foreach (var item in model.ItemQuantity)
                {
                    string[] data = item.Split(",");
                    int idd = int.Parse(data[0]);
                    int quantity = int.Parse(data[1]);
                    decimal price = 0;

                    if (data.Length > 2)
                        decimal.TryParse(data[2], out price);
                    ItemService? serv = _context.ItemServices.FirstOrDefault(s => s.Id == idd);
                    if (serv == null)
                        continue;
                    var orderItem = new OrderListItem
                    {
                        Description = model.Description,
                        DateAdded = DateTime.Now,
                        Price = price,
                        Quantity = quantity,
                        DiscountPercentage = model.DiscountPercentage,
                        IsBookedOnline = model.IsBookedOnline,
                        ItemServiceId = serv.Id,
                        CanceledDate = null,
                        ConfirmedDate = null,
                        ReservationDate = beginReserv, //  ⁄ÌÌ‰  «—ÌŒ «·ÕÃ“
                    };
                    order.Items.Add(orderItem);
                    beginReserv = beginReserv.AddMinutes(serv.Duration == 0 ? 15 : serv.Duration); // “Ì«œ… ”«⁄… ·ﬂ· Œœ„…
                }

                // ≈÷«›… «·ÕÃ“ ≈·Ï ﬁ«⁄œ… «·»Ì«‰« 
                await _context.OrderListServices.AddAsync(order);
                await _context.SaveChangesAsync();

                // ≈—Ã«⁄ «” Ã«»… ‰«ÃÕ…
                return Ok(new { status = "success", bookingId = order.Id });
            }
            catch (Exception ex)
            {
                // „⁄«·Ã… «·√Œÿ«¡ Ê≈—Ã«⁄ —”«·… Œÿ√
                return StatusCode(500, new { message = "ÕœÀ Œÿ√ √À‰«¡ „⁄«·Ã… «·ÕÃ“", error = ex.Message });
            }
        }



        [HttpGet]
        public async Task<IActionResult> EditOrder(int id)
        {
            var order = await _context.OrderListServices
                .Include(x => x.Customer)
                .Include(x => x.Items)
                .ThenInclude(x => x.Service)
                .FirstOrDefaultAsync(x => x.Id == id);
            // »Ì«‰«  «› —«÷Ì…
            var orderListService = new OrderListServiceViewModel
            {
                Id = order.Id,
                CustomerId = order.CustomerId,
                DateAdded = order.ReservationDate,
                DayOfWeek = order.DayOfWeek,
                IsReserve = order.IsReserve,
                ReservationDate = order.ReservationDate,
                InvoiceId = order.Invoice?.Id ?? 0,
                Description = order.Items?.FirstOrDefault()?.Description ?? string.Empty,
                IsBookedOnline = order.Items?.FirstOrDefault()?.IsBookedOnline ?? false,
                DiscountPercentage = order.Items?.FirstOrDefault()?.DiscountPercentage ?? 0,
                ItemQuantity = order.Items?.Select(x => $"{x.ItemServiceId},{x.Quantity},{x.Price}").ToList() ?? new List<string>(),
                PaymentMethod = order.Invoice?.PaymentMethod ?? "Cash",
                Total = order.Invoice?.Total ?? 0,
            };


            ViewBag.Services = (await _context.ItemServices.ToListAsync()) ?? new List<ItemService>();
            ViewBag.Customers = new SelectList((await _context.Customers.ToListAsync()) ?? new List<Customer>(), "Id", "Name");
            return View(orderListService);
        }

        [HttpPost]
        public async Task<IActionResult> EditOrder([FromForm] OrderListServiceViewModel model)
        {

            if (!ModelState.IsValid || !model.CustomerId.HasValue || model.CustomerId.Value == 0)
            {
                ViewBag.Services = (await _context.ItemServices.ToListAsync()) ?? new List<ItemService>();
                ViewBag.Customers = new SelectList((await _context.Customers.ToListAsync()) ?? new List<Customer>(), "Id", "Name");
                return View(model);
            }
            else
            {
                var transaction = await _context.Database.BeginTransactionAsync();

                var existOrder = await _context.OrderListServices.FirstOrDefaultAsync(x => x.Id == model.Id);
                if (existOrder == null)
                {
                    return RedirectToAction(nameof(EditOrder), new { id = model.Id });
                }
                try
                {


                    // «Õ–› «·⁄‰«’— «·”«»ﬁ…
                    var oldItems = await _context.orderListItems
                        .Where(i => i.OrderListServiceId == existOrder.Id)
                        .ToListAsync();

                    _context.orderListItems.RemoveRange(oldItems);

                    existOrder.DayOfWeek = model.DayOfWeek;
                    existOrder.IsReserve = model.IsReserve;
                    existOrder.Items = new List<OrderListItem>();
                    existOrder.CustomerId = model.CustomerId;
                    existOrder.ReservationDate = model.ReservationDate;
                    foreach (string item in model.ItemQuantity)
                    {
                        string[] data = item.Split(",");
                        int idd = int.Parse(data[0]);
                        int quantity = int.Parse(data[1]);
                        decimal price = 0;

                        if (data.Length > 2)
                            decimal.TryParse(data[2], out price);

                        ItemService? serv = _context.ItemServices.FirstOrDefault(s => s.Id == idd);
                        if (serv == null)
                            continue;
                        var orderItem = new OrderListItem
                        {
                            Description = model.Description,
                            DateAdded = DateTime.Now,
                            Price = price,
                            Quantity = quantity,
                            DiscountPercentage = model.DiscountPercentage,
                            IsBookedOnline = model.IsBookedOnline,
                            ItemServiceId = serv.Id,
                            CanceledDate = null,
                            ConfirmedDate = null,
                        };
                        existOrder.Items.Add(orderItem);
                    }

                    model.ConfirmedDate = DateTime.Now;
                    var reservation = _context.OrderListServices.Update(existOrder);
                    var invoice = await _context.Invoices.FirstOrDefaultAsync(x => x.OrderListServiceId == existOrder.Id);
                    if (invoice is null)
                    {
                        await transaction.RollbackAsync();
                        return View(model);
                    }
                    invoice.UpdateDate = DateTime.Now;
                    invoice.Discount = existOrder.Items.First().DiscountPercentage;
                    invoice.IsOpen = true;
                    invoice.PaymentMethod = "Cash";
                    invoice.Remain = existOrder.Items.Sum(x => x.Price * x.Quantity) - existOrder.Items.Sum(x => x.Price * x.Quantity * (x.DiscountPercentage / 100));
                    invoice.SubTotal = existOrder.Items.Sum(x => x.Price * x.Quantity);
                    invoice.TaxPercentage = 0.15m;// Example tax percentage, adjust as needed
                    _context.Invoices.Update(invoice);
                    await _context.SaveChangesAsync();
                    await transaction.CommitAsync();
                }
                catch (Exception ex)
                {
                    await transaction.RollbackAsync();
                    ViewBag.Services = (await _context.ItemServices.ToListAsync()) ?? new List<ItemService>();
                    ViewBag.Customers = new SelectList((await _context.Customers.ToListAsync()) ?? new List<Customer>(), "Id", "Name");
                    return View(model);
                }

                return RedirectToAction("Index", new { bId = model.InvoiceId });
            }
        }

        [HttpPost]
        public async Task<IActionResult> Payment([FromBody] PaidViewModel model)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            var exitInvoice = _context.Invoices.FirstOrDefault(x => x.Id == model.InvoiceId);
            if (exitInvoice is null)
            {
                return NotFound();
            }
            if (exitInvoice.IsOpen == false)
            {
                return BadRequest("Invoice is already closed.");
            }
            if (exitInvoice.Remain <= 0)
            {
                return BadRequest("·« ÌÊÃœ „»·€ „” Õﬁ ·Â–Â «·›« Ê—…");
            }
            if (model.AmountPaid <= 0)
            {
                return BadRequest("«·„»·€ «·„œ›Ê⁄ ÌÃ» √‰ ÌﬂÊ‰ √ﬂ»— „‰ «·’›—");
            }
            if (model.AmountPaid > exitInvoice.Remain)
            {
                return BadRequest("«·„»·€ «·„œ›Ê⁄ √ﬂ»— „‰ «·„»·€ «·„” Õﬁ");
            }
            if (model.AmountPaid < exitInvoice.Remain)
            {
                return BadRequest("«·„»·€ «·„œ›Ê⁄ √ﬁ· „‰ «·„»·€ «·„” Õﬁ");
            }
            exitInvoice.IsOpen = false;
            exitInvoice.UpdateDate = DateTime.Now;
            exitInvoice.Remain = 0;
            exitInvoice.AmountPaid = model.AmountPaid;
            exitInvoice.PaymentMethod = model.PaymentMethod;
            exitInvoice.PaymentDate = model.PaymentDate;
            _context.Invoices.Update(exitInvoice);
            await _context.SaveChangesAsync();

            return RedirectToAction(nameof(Index));

        }

        [HttpGet]
        public async Task<IActionResult> InvoiceCreate(int id)
        {
            var order = await _context.OrderListServices.Include(x => x.Items).FirstOrDefaultAsync(x => x.Id == id);
            if (order is null || order.Items is null)
            {
                return BadRequest("Order not found");
            }
            var existingInvoice = await _context.Invoices.FirstOrDefaultAsync(x => x.OrderListServiceId == id);
            if (existingInvoice is not null)
            {
                return Ok(new { invoiceId = existingInvoice.Id });
            }

            var invoice = new Invoice
            {
                DateAdded = DateTime.Now,
                OrderListServiceId = id,
                Description = "create invoice for order",
                Discount = order.Items.First().DiscountPercentage,
                IsOpen = true,
                PaymentMethod = "Cash",
                SalonInvoiceSequence = 1, // Implement your sequence logic
                SubTotal = order.Items.Sum(x => x.Price * x.Quantity),
                TaxPercentage = 0.15m
            };
            invoice.Remain = invoice.Total;

            try
            {
                await _context.Invoices.AddAsync(invoice);
                await _context.SaveChangesAsync();
                return Ok(new { invoiceId = invoice.Id });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating invoice for order {OrderId}", id);
                return StatusCode(500, "An error occurred while creating the invoice");
            }
        }

        
        [HttpGet]
        public IActionResult Edit(int id)
        {
            var invoice = _context.Invoices
                .Include(x => x.OrderListService)
                .ThenInclude(x => x.Items)
                .ThenInclude(x => x.Service)
                .Include(x => x.OrderListService)
                .ThenInclude(x => x.Customer)
                .FirstOrDefault(x => x.Id == id);
            if (invoice == null)
            {
                return RedirectToAction(nameof(Index));
            }
            ViewBag.QR = GetInvoiceQR(invoice);
            return View(invoice);
        }
        private byte[] GetInvoiceQR(Invoice invoice)
        {

            string qrString = invoice.OrderListService.Customer.Name + " , " + DateTime.Now.ToShortDateString() + " , "
                + Math.Round(invoice.SubTotal, 1) + " , " + Math.Round(invoice.Total, 1);

            QrCode qr = new();

            // byte[] bitmapBytes = BitmapToBytes(qr.QRCodeGenerate(qrString)); //Convert bitmap into a byte array
            //ﬁ„‰« »«” œ⁄«¡ «·œ«·… „»«‘—… œÊ‰ «·Õ«Ã… «·Ï «· ÕÊÌ·
            var qrBytes = qr.QRCodeGenerate(qrString);
            return qrBytes;
        }


        //[HttpPost]
        //public async Task<IActionResult> ReportDeletions([FromBody] List<OperationLog> deleted)
        //{
        //    if (!ModelState.IsValid) return BadRequest(ModelState);
        //    await _context.DeletionLogs.AddRangeAsync(deleted.Select(d => new DeletionLog
        //    {
        //        Id = d.Id,
        //        Timestamp = DateTimeOffset.FromUnixTimeMilliseconds(d.Timestamp).DateTime
        //    }));
        //    await _context.SaveChangesAsync();
        //    return Ok();
        //}
        [HttpGet("ping")]
        public IActionResult Ping()
        {
            return Ok();
        }

        [HttpGet("keys")]
        public IActionResult GetKeys()
        {
            return Ok(new
            {
                encryptionKey = "your-secure-key-123",
                hmacKey = "your-hmac-key-456"
            });
        }
        public IActionResult Privacy()
        {
            return View();
        }

        [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
        public IActionResult Error()
        {
            return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
        }
    }
}
