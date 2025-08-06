using Microsoft.EntityFrameworkCore;
using Reservations.Models;

namespace Reservations.Data
{
    public class ReservationContext : DbContext
    {
        public ReservationContext(DbContextOptions<ReservationContext> options)
            : base(options)
        {
        }

        public DbSet<Customer> Customers { get; set; }
        public DbSet<Invoice> Invoices { get; set; }
        public DbSet<ItemService> ItemServices { get; set; }
        public DbSet<OrderListService> OrderListServices { get; set; }
        public DbSet<OrderListItem> orderListItems { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configure Customer
            modelBuilder.Entity<Customer>()
                .Property(c => c.DateAdded)
                .HasDefaultValue(new DateTime(2024, 01, 01));

            modelBuilder.Entity<Customer>()
                .Property(c => c.BirthDay)
                .IsRequired(false);

            // Configure Invoice
            modelBuilder.Entity<Invoice>()
                .Property(i => i.DateAdded)
                .HasDefaultValue(new DateTime(2024, 01, 01));

            modelBuilder.Entity<Invoice>()
                .Property(i => i.UpdateDate)
                .HasDefaultValue(new DateTime(2024, 01, 01));

            modelBuilder.Entity<Invoice>()
                .Property(i => i.SubTotal)
                .HasColumnType("money");

            modelBuilder.Entity<Invoice>()
                .Property(i => i.Remain)
                .HasColumnType("money");
            modelBuilder.Entity<Invoice>()
                .Property(i => i.AmountPaid)
                .HasColumnType("money");

            modelBuilder.Entity<Invoice>()
                .Property(i => i.Discount)
                .HasColumnType("decimal(18,4)")
                .HasDefaultValue(0);

            modelBuilder.Entity<Invoice>()
                .Property(i => i.TaxPercentage)
                .HasColumnType("decimal(18,4)");

            // Configure ItemOrder
            modelBuilder.Entity<ItemService>()
                .Property(i => i.DateAdded)
                .HasDefaultValue(new DateTime(2024, 01, 01));

            modelBuilder.Entity<ItemService>()
                .Property(i => i.Price)
                .HasColumnType("money");

            

            // Configure OrderListService
            modelBuilder.Entity<OrderListItem>()
                .Property(o => o.DateAdded)
                .HasDefaultValue(new DateTime(2024, 01, 01));

            modelBuilder.Entity<OrderListItem>()
                .Property(o => o.Price)
                .HasColumnType("money");

            //modelBuilder.Entity<OrderListItem>()
            //    .Property(o => o.DiscountPercentage)
            //    .HasColumnType("decimal(18,4)");

            //modelBuilder.Entity<OrderListItem>()
            //    .Property(o => o.DiscountAmount)
            //    .HasColumnType("money");

            //modelBuilder.Entity<OrderListItem>()
            //    .Property(o => o.Total)
            //    .HasColumnType("decimal(18,4)");

            // Configure relationships
            modelBuilder.Entity<OrderListService>()
                .HasOne(i => i.Customer)
                .WithMany(c => c.Orders)
                .HasForeignKey(i => i.CustomerId)
                .OnDelete(DeleteBehavior.Restrict);


            modelBuilder.Entity<OrderListItem>()
                .HasOne(o => o.Service)
                .WithMany()
                .HasForeignKey(o => o.ItemServiceId)
                .OnDelete(DeleteBehavior.Restrict);
            
            modelBuilder.Entity<OrderListItem>()
                .HasOne(o => o.OrderListService)
                .WithMany(x => x.Items)
                .HasForeignKey(o => o.OrderListServiceId)
                .OnDelete(DeleteBehavior.Restrict);
            
            modelBuilder.Entity<OrderListService>()
                .HasMany(o => o.Items)
                .WithOne(x => x.OrderListService)
                .HasForeignKey(x => x.OrderListServiceId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}