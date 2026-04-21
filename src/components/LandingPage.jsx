import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Button } from './Button';
import './LandingPage.css';

export const LandingPage = ({ onEnter }) => {
    const teamMembers = [
        'VARUN PRASATH D',
        'VILASHINI M',
        'RITHIKA G',
        'KARTHIKA KR'
    ];

    return (
        <div className="landing-page">
            <div className="landing-content">
                <motion.div
                    className="landing-header"
                    initial={{ opacity: 0, y: -50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1 }}
                >
                    <motion.h1
                        className="landing-title"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1, delay: 0.3 }}
                    >
                        <span className="gradient-text">Texveo3</span>
                    </motion.h1>
                    <motion.p
                        className="landing-subtitle"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 1, delay: 0.6 }}
                    >
                        Transform your text into engaging educational videos
                    </motion.p>
                </motion.div>

                <motion.div
                    className="landing-center"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1, delay: 0.9 }}
                >
                    <Button
                        onClick={onEnter}
                        className="enter-button"
                    >
                        <span>Enter App</span>
                        <ArrowRight size={24} />
                    </Button>
                </motion.div>

                <motion.div
                    className="team-credits"
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, delay: 1.2 }}
                >
                    <h3 className="credits-title">Created by</h3>
                    <div className="team-members">
                        {teamMembers.map((member, index) => (
                            <motion.div
                                key={member}
                                className="team-member"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.5, delay: 1.4 + index * 0.1 }}
                            >
                                {member}
                            </motion.div>
                        ))}
                    </div>

                    <motion.div
                        className="institutional-details"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: 2 }}
                    >
                        <div className="detail-line">II YEAR STUDENTS</div>
                        <div className="detail-line">CSE(AI&ML) DEPARTMENT</div>
                        <div className="detail-line">KANGEYAM INSTITUTE OF TECHNOLOGY</div>
                    </motion.div>
                </motion.div>
            </div>
        </div>
    );
};
