const express = require("express");
const {connectToMongoDB} = require("./connect");
const cookieParser = require("cookie-parser");

const path = require("path");

const Url = require("./models/url"); 
const {checkForAuthentication, restrictTo} = require("./middlewares/auth")
const urlRoute = require("./routes/url");
const staticRoute = require("./routes/staticRouter");
const userRoute = require("./routes/user");

const { findByIdAndUpdate } = require("./models/url");
const app = express();

const PORT = 8001;

connectToMongoDB("mongodb://127.0.0.1:27017/short-url").then(()=>{
    console.log("MongoDB connected");
})
app.use(express.urlencoded({extended:false}));
app.use(express.json());
app.use(cookieParser());
app.use(checkForAuthentication);

app.set("view engine", "ejs");
app.set("views", path.resolve("./views"));

app.use("/",  staticRoute);
app.use("/url", restrictTo(["NORMAL", "ADMIN"]), urlRoute); 
app.use("/user", userRoute);

app.get("/test", (req,res)=>{
    return res.render("home");
});

app.get("/url/:shortId", async (req,res)=>{
    const shortId = req.params.shortId;
    const entry = await Url.findOneAndUpdate({
        shortId,
        },
        {
            $push:{
                visitHistory : {
                    timestamp :Date.now(),
                }
            },
        }
    );
    res.redirect(entry.redirectUrl);
});

app.listen(PORT, ()=>{
    console.log(`sever start at PORT no. ${PORT}` );
})
