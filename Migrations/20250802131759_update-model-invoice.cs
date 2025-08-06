using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Reservations.Migrations
{
    /// <inheritdoc />
    public partial class updatemodelinvoice : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_OrderListServices_Invoices_InvoiceId",
                table: "OrderListServices");

            migrationBuilder.DropIndex(
                name: "IX_OrderListServices_InvoiceId",
                table: "OrderListServices");

            migrationBuilder.DropColumn(
                name: "InvoiceId",
                table: "OrderListServices");

            migrationBuilder.AddColumn<int>(
                name: "OrderListServiceId",
                table: "Invoices",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateIndex(
                name: "IX_Invoices_OrderListServiceId",
                table: "Invoices",
                column: "OrderListServiceId",
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Invoices_OrderListServices_OrderListServiceId",
                table: "Invoices",
                column: "OrderListServiceId",
                principalTable: "OrderListServices",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Invoices_OrderListServices_OrderListServiceId",
                table: "Invoices");

            migrationBuilder.DropIndex(
                name: "IX_Invoices_OrderListServiceId",
                table: "Invoices");

            migrationBuilder.DropColumn(
                name: "OrderListServiceId",
                table: "Invoices");

            migrationBuilder.AddColumn<int>(
                name: "InvoiceId",
                table: "OrderListServices",
                type: "int",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_OrderListServices_InvoiceId",
                table: "OrderListServices",
                column: "InvoiceId",
                unique: true,
                filter: "[InvoiceId] IS NOT NULL");

            migrationBuilder.AddForeignKey(
                name: "FK_OrderListServices_Invoices_InvoiceId",
                table: "OrderListServices",
                column: "InvoiceId",
                principalTable: "Invoices",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
