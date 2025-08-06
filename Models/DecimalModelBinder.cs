// DecimalModelBinder.cs
using Microsoft.AspNetCore.Mvc.ModelBinding;
using System.Globalization;

namespace Reservations.Models
{
    public class DecimalModelBinder : IModelBinder
    {
        public Task BindModelAsync(ModelBindingContext bindingContext)
        {
            if (bindingContext == null)
                throw new ArgumentNullException(nameof(bindingContext));

            var valueProviderResult = bindingContext.ValueProvider.GetValue(bindingContext.ModelName);
            if (valueProviderResult == ValueProviderResult.None)
            {
                return Task.CompletedTask;
            }

            var value = valueProviderResult.FirstValue;
            if (string.IsNullOrEmpty(value))
            {
                return Task.CompletedTask;
            }

            // Normalize decimal input (replace commas with dots)
            value = value.Replace(',', '.');

            try
            {
                // Parse decimal using InvariantCulture
                var decimalValue = decimal.Parse(value, NumberStyles.Any, CultureInfo.InvariantCulture);
                bindingContext.Result = ModelBindingResult.Success(decimalValue);
            }
            catch (FormatException)
            {
                bindingContext.ModelState.AddModelError(bindingContext.ModelName, "Invalid decimal format. Use format like 123.45.");
            }

            return Task.CompletedTask;
        }
    }
}