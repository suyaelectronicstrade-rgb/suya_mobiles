import { StyleSheet, Text, View, ScrollView } from 'react-native'
import React from 'react'
import CView from '../components/common/CView'

const TermsandConditions = () => {
    return (
        <CView style={{ flex: 1 }}>
            <ScrollView style={styles.container}>
                <Text style={styles.content}>
                    Suya Mobiles – Terms and Conditions
                    Effective Date: [April 12, 2025]

                    Welcome to Suya Mobiles! These Terms and Conditions (“Terms”) govern your use of our mobile application and services. By accessing or using Suya Mobiles, you agree to be bound by these Terms.

                    1. Use of Services
                    Suya Mobiles is a platform that enables users to sell or repair smartphones and electronic devices. You agree to provide accurate and current information during transactions and to use the app in compliance with all applicable laws.

                    2. Account Registration
                    You must be at least 18 years old to use Suya Mobiles. You are responsible for safeguarding your account credentials. Suya Mobiles is not liable for any unauthorized use of your account.

                    3. Pricing & Payments
                    Prices for services or devices shown in the app are subject to change without notice. Payments are processed through secure third-party payment gateways.

                    4. Device Evaluation
                    Device value estimates are based on the information provided by the user and are subject to change upon physical inspection.

                    5. Pickup and Delivery
                    Suya Mobiles provides pickup and delivery services in select areas. Any delays or rescheduling will be communicated accordingly.

                    6. Prohibited Activities
                    You agree not to misuse the platform, engage in fraudulent activities, or attempt to harm the platform or other users in any way.

                    7. Termination
                    Suya Mobiles may suspend or terminate your access at any time for violation of these Terms.

                    8. Changes to Terms
                    We may update these Terms from time to time. Continued use of the app constitutes acceptance of the new Terms.

                    9. Contact Us
                    For questions regarding these Terms, email us at: support@mobifix.in
                </Text>
            </ScrollView>
        </CView>

    )
}

export default TermsandConditions

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: '#fff',
    },
    content: {
        fontSize: 14,
        lineHeight: 20,
        color: '#333',
    }
})