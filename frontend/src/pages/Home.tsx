import Hero from "../components/home/Hero";
import HomeCategories from "../components/home/HomeCategories";
import RecommendedProducts from "../components/home/RecommendedProducts";
import WhyChooseUs from "../components/home/WhyChooseUs";
import Footer from "../components/layout/Footer";

const Home =()=>{
  return(
    <>
    <Hero/>
    <RecommendedProducts/>
    <HomeCategories/>
    <WhyChooseUs/>
    <Footer/>
    </>
  )
}
export default Home;