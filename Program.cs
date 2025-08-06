using Microsoft.EntityFrameworkCore;
using Reservations.Data;
using Microsoft.Extensions.DependencyInjection;
using System.Globalization;
using Microsoft.AspNetCore.Mvc.ModelBinding.Binders;
using Reservations.Models; // Add this to ensure extension methods like UseSqlServer are available  

var builder = WebApplication.CreateBuilder(args);

// Configure invariant culture for consistent decimal parsing
var cultureInfo = CultureInfo.InvariantCulture;
CultureInfo.DefaultThreadCurrentCulture = cultureInfo;
CultureInfo.DefaultThreadCurrentUICulture = cultureInfo;

// Register custom decimal model binder
builder.Services.AddControllersWithViews(options =>
{
    options.ModelBinderProviders.Insert(0, new DecimalModelBinderProvider());
});

// Add services to the container.  
builder.Services.AddControllersWithViews();
// Configure DbContext  
builder.Services.AddDbContext<ReservationContext>(options =>
           options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection"))
       );

// ≈⁄œ«œ CORS ··”„«Õ »«·ÿ·»«  „‰ «·Ê«ÃÂ… «·√„«„Ì…
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", builder =>
    {
        builder.AllowAnyOrigin()
               .AllowAnyMethod()
               .AllowAnyHeader();
    });
});

// ≈⁄œ«œ ÷€ÿ «·„Ê«—œ
builder.Services.AddResponseCompression(options =>
{
    options.EnableForHttps = true;
});
var app = builder.Build();

// Configure the HTTP request pipeline.  
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.  
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseStaticFiles();

app.UseRouting();

app.UseAuthorization();


// «” Œœ«„ CORS
app.UseCors("AllowAll");

app.MapControllerRoute(
   name: "default",
   pattern: "{controller=Home}/{action=Index}/{id?}");

// ≈⁄œ«œ ÷€ÿ «·«” Ã«»…
app.UseResponseCompression();
app.Run();
