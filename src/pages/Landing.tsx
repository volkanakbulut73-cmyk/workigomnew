import { Header } from '../components/landing/Header';
import { Hero } from '../components/landing/Hero';
import { TaskStages } from '../components/landing/TaskStages';
import { WhyJoin } from '../components/landing/WhyJoin';
import { Market } from '../components/landing/Market';
import { Ecosystem } from '../components/landing/Ecosystem';
import { Footer } from '../components/landing/Footer';
import { AdminDirectLogin } from '../components/landing/AdminDirectLogin';

const Landing = () => {
    return (
        <div className="bg-background-light min-h-screen overflow-x-hidden text-white">
            <Header />
            <main>
                <Hero />
                {/* Divider */}
                <div className="h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
                <TaskStages />
                <div className="h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
                <WhyJoin />
                <div className="h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
                <Market />
                <Ecosystem />
            </main>
            <Footer />
            <AdminDirectLogin />
        </div>
    );
};

export default Landing;
