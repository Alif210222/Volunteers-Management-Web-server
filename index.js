require('dotenv').config()
const express = require('express')
const cors = require("cors")
const app = express()
const port =process.env.PORT || 3000
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');




app.use(express.json())
app.use(cors())


// CONNECT TO DATABASE 



const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.bkye2zi.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();
    const postCollection = client.db("volunteerDB").collection("posts")
    const requestCollection = client.db("volunteerDB").collection("requestPosts")


    // need volunteer post get mathode
     app.get("/posts", async (req,res) =>{
      const {searchParams} = req.query;
      let query = {}
        if(searchParams){
           query = {title:{ $regex: searchParams, $options:"i"}}
        } 
        const result = await postCollection.find(query).toArray()
        res.send(result)
     })

     // data get by based on upcomming date 
      
     app.get("/recentPost", async(req,res) =>{
      const result = await postCollection.find().sort({date:1}).limit(6).toArray()
      res.send(result)
     })

     
     // get single data from database 
     app.get("/postDetails/:id" , async (req,res) =>{
      const id = req.params.id;
      const query = {_id: new ObjectId(id)}
      const result = await postCollection.findOne(query)
      res.send(result)
     })

// need volunteer post data get by email for my post section

   app.get("/myPost/:email", async(req,res) =>{
          const email = req.params.email;
          const query = {email: email}
          const result = await postCollection.find(query).toArray()
          res.send(result)
   })



    // need volunteer data save in database 

   app.post("/addPost",async(req,res) =>{
   const newPost  = req.body;
   const member = newPost.member
   newPost.member = parseInt(member)
   const result = await postCollection.insertOne(newPost)
   res.send(result)
   })


// post data update in database 
   app.put("/updatePost/:id" , async (req,res) =>{
    const updatePost = req.body; 
    const member = updatePost.member;
    updatePost.member = parseInt(member) 
   const id = req.params.id;
   const filter = {_id: new ObjectId(id)}
   const options = {upsert:true}
   
   
   const updateDoc = {
     $set : updatePost
   }
   const result = await postCollection.updateOne(filter,updateDoc,options)
   res.send(result)
   })

// delete post api calling '

   app.delete("/deletePost/:id" ,async (req ,res) =>{
         const id = req.params.id;
         const filter = {_id: new ObjectId(id)}
         const result = await  postCollection.deleteOne(filter)
         res.send(result)
   })



// -----------------------------------    volunteer  section
   

// get volunteer request post by email

   app.get("/requestPost/:email", async(req,res) =>{
          const email = req.params.email;
          const query = {volunteerEmail: email}
          const result = await requestCollection.find(query).toArray()
          res.send(result)
   })



   // VOLUNTEER REQUEST POST ADDED IN DATABASE 

   app.post("/addRequest/:requestId" , async (req,res) =>{
    const id =req.params.requestId
    const newRequest  = req.body;
    const member = newRequest.member;
    newRequest.member = parseInt(member)
    const result = await requestCollection.insertOne(newRequest)

    if(result.acknowledged){
      await postCollection.updateOne(
        {_id: new ObjectId(id)},
        {
          $inc:{
            member: -1,
          },
        }

      )
    }
    res.send(result)
   })


   // request post delete mathode

      app.delete("/deleteRequest/:id", async(req,res)=>{
        const id = req.params.id;
        const  filter = {_id: new ObjectId(id)}
        const result = await   requestCollection.deleteOne(filter)
        res.send(result)
      } )



    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);







app.get('/', (req, res) => {
  res.send('Volunteer management web running!')
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})