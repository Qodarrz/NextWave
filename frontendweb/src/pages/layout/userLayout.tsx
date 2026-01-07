import { Outlet } from "react-router-dom";
import Header from "../../component/Layout/Header";
import Footer from "../../component/Layout/Footer";

const UserLayout = () => {
  return (
    <>
      <Header />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </>
  );
};

export default UserLayout;
