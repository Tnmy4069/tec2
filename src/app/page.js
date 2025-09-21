'use client'

import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowRight, Users, Lightbulb, Trophy, Network, GraduationCap } from 'lucide-react'
import Link from 'next/link'

export default function HomePage() {
  const fadeInUp = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  }

  const stagger = {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const keyPoints = [
    {
      icon: Trophy,
      title: "National Recognition",
      description: "Gain national recognition for your institution and its student community"
    },
    {
      icon: Users,
      title: "Industry Mentorship", 
      description: "Exclusive mentorship from industry leaders & domain experts"
    },
    {
      icon: Network,
      title: "Investor Connect",
      description: "Connect with angel investors, VCs, ecosystem enablers"
    },
    {
      icon: GraduationCap,
      title: "Ecosystem Presence",
      description: "Strengthen your college's entrepreneurial ecosystem presence"
    },
    {
      icon: Lightbulb,
      title: "Hands-on Challenges",
      description: "Build student capacity via hands-on challenges"
    }
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-30"></div>
        <div className="absolute inset-0 racing-lines opacity-20"></div>
        <div className="relative container mx-auto px-4 py-20 lg:py-32">
          <motion.div
            initial="initial"
            animate="animate"
            variants={stagger}
            className="text-center max-w-6xl mx-auto"
          >
            <motion.h1
              variants={fadeInUp}
              className="text-4xl md:text-6xl lg:text-7xl font-bold text-gradient mb-6"
            >
              Greetings from the Entrepreneurship Cell,
              <span className="block text-3xl md:text-5xl lg:text-6xl mt-2 text-foreground">
                MET Institute of Technology, Nashik
              </span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-4xl mx-auto leading-relaxed"
            >
              Introducing <span className="font-semibold text-primary">TEC 2025</span> (Tech & Entrepreneurship Challenge), 
              a Pan-India initiative designed to empower student E-Cells and foster innovation, 
              leadership, and real-world entrepreneurial problem solving.
            </motion.p>

            <motion.div
              variants={fadeInUp}
              className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
            >
              <Link href="/register/leader">
                <Button size="lg" className="text-lg px-8 py-6 f1-accent">
                  Register Your E-Cell
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Button 
                variant="outline" 
                size="lg" 
                className="text-lg px-8 py-6 border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                onClick={() => document.getElementById('about-tec').scrollIntoView({ behavior: 'smooth' })}
              >
                Learn More
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Key Points Section */}
      <section className="py-20 bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.h2
              variants={fadeInUp}
              className="text-3xl md:text-5xl font-bold text-foreground mb-4"
            >
              Why Join TEC 2025?
            </motion.h2>
            <motion.p
              variants={fadeInUp}
              className="text-xl text-muted-foreground max-w-3xl mx-auto"
            >
              Unlock opportunities, build networks, and transform your entrepreneurial journey
            </motion.p>
          </motion.div>

          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={stagger}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto"
          >
            {keyPoints.map((point, index) => (
              <motion.div key={index} variants={fadeInUp}>
                <Card className="h-full hover:shadow-lg transition-shadow duration-300 f1-card">
                  <CardHeader className="text-center">
                    <div className="mx-auto w-16 h-16 f1-accent rounded-full flex items-center justify-center mb-4">
                      <point.icon className="h-8 w-8 text-white" />
                    </div>
                    <CardTitle className="text-xl font-semibold text-card-foreground">{point.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-center text-muted-foreground">
                      {point.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* About TEC Section */}
      <section id="about-tec" className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={stagger}
            className="max-w-4xl mx-auto text-center"
          >
            <motion.h2
              variants={fadeInUp}
              className="text-3xl md:text-5xl font-bold text-foreground mb-8"
            >
              About TEC 2025
            </motion.h2>
            <motion.p
              variants={fadeInUp}
              className="text-lg text-muted-foreground mb-8 leading-relaxed"
            >
              The Tech & Entrepreneurship Challenge is a comprehensive platform designed to bridge the gap 
              between academic learning and real-world entrepreneurial success. Our initiative focuses on 
              practical skill development, industry connections, and sustainable ecosystem building.
            </motion.p>
            <motion.div variants={fadeInUp}>
              <Link href="/register/leader">
                <Button size="lg" className="text-lg px-8 py-6 f1-accent">
                  Start Your Journey
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-2xl font-bold mb-4 text-gradient">TEC 2025</h3>
          <p className="text-muted-foreground mb-6">
            Empowering the next generation of entrepreneurs
          </p>
          <div className="flex justify-center space-x-6">
            <Link href="/login" className="text-muted-foreground hover:text-primary transition-colors">
              Login
            </Link>
            <Link href="/register/leader" className="text-muted-foreground hover:text-primary transition-colors">
              Register
            </Link>
            <Link href="/contact" className="text-muted-foreground hover:text-primary transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
