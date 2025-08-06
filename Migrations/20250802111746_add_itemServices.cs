using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Reservations.Migrations
{
    /// <inheritdoc />
    public partial class add_itemServices : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_orderListItems_ItemOrders_ItemServiceId",
                table: "orderListItems");

            migrationBuilder.DropPrimaryKey(
                name: "PK_ItemOrders",
                table: "ItemOrders");

            migrationBuilder.DropColumn(
                name: "Discriminator",
                table: "ItemOrders");

            migrationBuilder.RenameTable(
                name: "ItemOrders",
                newName: "ItemServices");

            migrationBuilder.AlterColumn<int>(
                name: "Duration",
                table: "ItemServices",
                type: "int",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);

            migrationBuilder.AddPrimaryKey(
                name: "PK_ItemServices",
                table: "ItemServices",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_orderListItems_ItemServices_ItemServiceId",
                table: "orderListItems",
                column: "ItemServiceId",
                principalTable: "ItemServices",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_orderListItems_ItemServices_ItemServiceId",
                table: "orderListItems");

            migrationBuilder.DropPrimaryKey(
                name: "PK_ItemServices",
                table: "ItemServices");

            migrationBuilder.RenameTable(
                name: "ItemServices",
                newName: "ItemOrders");

            migrationBuilder.AlterColumn<int>(
                name: "Duration",
                table: "ItemOrders",
                type: "int",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AddColumn<string>(
                name: "Discriminator",
                table: "ItemOrders",
                type: "nvarchar(13)",
                maxLength: 13,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddPrimaryKey(
                name: "PK_ItemOrders",
                table: "ItemOrders",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_orderListItems_ItemOrders_ItemServiceId",
                table: "orderListItems",
                column: "ItemServiceId",
                principalTable: "ItemOrders",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
