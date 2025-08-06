using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Reservations.Migrations
{
    /// <inheritdoc />
    public partial class UpdateRelationOrder : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_orderListItems_OrderListServices_OrderListServiceId",
                table: "orderListItems");

            migrationBuilder.AddForeignKey(
                name: "FK_orderListItems_OrderListServices_OrderListServiceId",
                table: "orderListItems",
                column: "OrderListServiceId",
                principalTable: "OrderListServices",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_orderListItems_OrderListServices_OrderListServiceId",
                table: "orderListItems");

            migrationBuilder.AddForeignKey(
                name: "FK_orderListItems_OrderListServices_OrderListServiceId",
                table: "orderListItems",
                column: "OrderListServiceId",
                principalTable: "OrderListServices",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
