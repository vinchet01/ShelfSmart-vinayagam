1.AI Tools Used
Tool: ChatGPT projects section
![alt text](image.png)

Techstack used:
PERN stack
PostgreSQL,Express,React,Nodejs

Build Workflow:
Steps:
1)PostgreSQL database tables defining
2)setup express server backend
3)setup react frontend
4)Make React components of sidebar,billing,dashboard,inventory product management.
5)write queries for accessing,updating, database tables
6)styling fonts,layouting

Where AI was wrong and i corrected it:

1)chatgpt was adding extra unnecessary columns in database tables.
i thought and kept the database tables short

i said this and them implemented it:
should i remove product id and put product sku instead?

why not use sku as primary key

bill id not required.set bill number are primary key and auto incrementing integer?

2)ChatGPT was giving lengthy codes in app.jsx .i told it to make components folder and break the code into components sidebar.jsx , productinventory.jsx

3)ChatGPT was weak in understanding the traditional small shop business.i implemented two types of bills sale and purchase
the purchasing from distributor,sellling to customers.cost of product is different
while purchasing from distributor and while selling to customer.maintaining cost price and selling price of each product.