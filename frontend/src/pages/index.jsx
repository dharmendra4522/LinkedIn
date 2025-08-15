import Head from "next/head";
import Image from "next/image";
import { useRouter } from "next/router";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import styles from "@/styles/Home.module.css";
import UserLayout from "@/layout/UserLayout";

const inter = Inter({ subsets: ["latin"] });

export default function Home() {
  const router = useRouter();

  return (
    <UserLayout>
      <div className={styles.container}>
        <div className={styles.mainContainer}>
          <div className={styles.mainContainer_left}>
            <p>Connect with Friends without Exaggeration</p>

            <p>A True Social media plateform, with stories no blufs!</p>

            <div
              onClick={() => {
                router.push("/login");
              }}
              className={styles.buttionJoin}
            >
              <p>Join Now</p>
            </div>
          </div>
          <div className={styles.mainContainer_right}>
            <img src="images/homemain_connection3.png" alt="Null" />
          </div>
        </div>
      </div>
    </UserLayout>
  )
}
