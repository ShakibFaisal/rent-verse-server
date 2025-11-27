const express = require('express');
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.ro7vec0.mongodb.net/?appName=Cluster0`;
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

const port = process.env.PORT || 4000;

async function run() {
  try {
    await client.connect();
    console.log("Successfully connected to MongoDB!");

    const db = client.db("renthouse");       // Database name
    const collection = db.collection("houses"); // Collection name

    // Get all houses
    app.get("/houses", async (req, res) => {
      const houses = await collection.find({}).toArray();
      res.json(houses);
    });

    // Get a single house by ID
    app.get("/houses/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const house = await collection.findOne({ _id: new ObjectId(id) });
        if (!house) return res.status(404).json({ message: "House not found" });
        res.json(house);
      } catch (err) {
        res.status(400).json({ message: "Invalid ID" });
      }
    });

    // Add a new house
    app.post("/houses", async (req, res) => {
      const newHouse = req.body;
      const result = await collection.insertOne(newHouse);
      res.json(result);
    });
    app.get("/sorthouse",async(req,res)=>{
        const cursor=collection.find().sort({size_sqft:-1}).limit(6)
        const result=await cursor.toArray()
        res.send(result)
    })
    app.get("/userhouse", async (req, res) => {
  const email = req.query.email;

  let query = {};

  if (email) {
    query = { "owner_email": email };
  }

  const result = await collection.find(query).toArray();
  res.send(result);
});
app.patch("/houses/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const updatedHouse = req.body;

    const query = { _id: new ObjectId(id) };

    const update = {
      $set: {
        title: updatedHouse.title,
        image: updatedHouse.image,
        location: updatedHouse.location,
        price_per_month: updatedHouse.price_per_month,
        bedrooms: updatedHouse.bedrooms,
        bathrooms: updatedHouse.bathrooms,
        size_sqft: updatedHouse.size_sqft,
        description: updatedHouse.description,
      },
    };

    const result = await collection.updateOne(query, update);
    res.send(result);
  } catch (error) {
    console.log(error);
    res.status(500).send({ message: "Update failed", error });
  }
});
// delete
  app.delete("/houses/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await collection.deleteOne(query);
      res.send(result);
    });

  } catch (err) {
    console.error(err);
  }
}

run().catch(console.dir);

// Test route
app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
