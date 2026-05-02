import { StyleSheet, Text, View, ScrollView } from 'react-native'
import React from 'react'
import CView from '../components/common/CView'

const PrivacyPolicy = () => {
    return (
        <CView style={{ flex: 1 }}>
            <ScrollView style={styles.container}>
                <Text style={styles.content}>
                    Suya Mobiles – Privacy Policy
                    Effective Date: [April 12, 2025]

                    Your privacy is important to us. This Privacy Policy explains how Suya Mobiles collects, uses, and protects your information.

                    1. Information We Collect
                    Personal Information: Name, phone number, email, address

                    Device Information: IMEI number, model, condition, etc.

                    Usage Data: App interaction, preferences, and crash reports

                    2. How We Use Your Information
                    We use your information to:

                    Facilitate transactions and repairs

                    Improve our app and services

                    Send updates and promotional messages (only if you opt-in)

                    3. Sharing of Information
                    We do not sell your personal information. We may share it with:

                    Trusted service partners (like logistics and payment providers)

                    Legal authorities if required by law

                    4. Security
                    We use encryption, secure storage, and limited access controls to protect your data.

                    5. Your Choices
                    You can update your personal information or request deletion by contacting us.

                    6. Children’s Privacy
                    Suya Mobiles is not intended for children under 13. We do not knowingly collect data from minors.

                    7. Changes to Policy
                    We may update this Privacy Policy periodically. We encourage you to review it regularly.

                    8. Contact Us
                    Questions about this policy? Email us at: privacy@mobifix.in
                </Text>
            </ScrollView>
        </CView>

    )
}

export default PrivacyPolicy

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