import React, { useEffect, useRef, useState } from 'react';
import { Modal, View, Text, StyleSheet, Animated } from 'react-native';
import { responsiveWidth } from '../helpers/responsiveStyles';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const MaintenanceModal = ({ visible, message, endTime }) => {
  const [timeLeft, setTimeLeft] = useState('');
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let timer;
    if (visible && endTime) {
      timer = setInterval(() => {
        const end = new Date(endTime);
        const now = new Date();
        const diff = end - now;

        if (diff <= 0) {
          setTimeLeft('Maintenance time exceeded');
          clearInterval(timer);
        } else {
          const hours = Math.floor(diff / (1000 * 60 * 60));
          const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          setTimeLeft(`${hours}h ${minutes}m remaining`);
        }
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [visible, endTime]);

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 5,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.loop(
          Animated.sequence([
            Animated.timing(rotateAnim, {
              toValue: 1,
              duration: 2000,
              useNativeDriver: true,
            }),
            Animated.timing(rotateAnim, {
              toValue: 0,
              duration: 2000,
              useNativeDriver: true,
            }),
          ])
        ),
        Animated.loop(
          Animated.sequence([
            Animated.timing(bounceAnim, {
              toValue: 1,
              duration: 1500,
              useNativeDriver: true,
            }),
            Animated.timing(bounceAnim, {
              toValue: 0,
              duration: 1500,
              useNativeDriver: true,
            }),
          ])
        ),
      ]).start();
    } else {
      scaleAnim.setValue(0);
      rotateAnim.setValue(0);
      bounceAnim.setValue(0);
    }
  }, [visible]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const bounce = bounceAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -20],
  });

  if (!visible) return null;

  return (
    <Modal transparent animationType="fade">
      <LinearGradient
        colors={['rgba(0,0,0,0.9)', 'rgba(0,0,0,0.8)']}
        style={styles.container}
      >
        <Animated.View 
          style={[
            styles.content,
            {
              transform: [{ scale: scaleAnim }]
            }
          ]}
        >
          <LinearGradient
            colors={['#2193b0', '#6dd5ed']}
            style={styles.headerGradient}
          >
            <View style={styles.iconContainer}>
              <Animated.View 
                style={[
                  styles.gearContainer, 
                  { transform: [{ rotate: spin }, { translateY: bounce }] }
                ]}
              >
                <Icon name="cog" size={50} color="#fff" />
              </Animated.View>
              <Animated.View 
                style={[
                  styles.wrenchContainer, 
                  { transform: [{ rotate: spin }, { translateY: bounce }] }
                ]}
              >
                <Icon name="wrench" size={40} color="#fff" />
              </Animated.View>
            </View>
            <Text style={styles.title}>System Maintenance</Text>
          </LinearGradient>

          <View style={styles.contentContainer}>
            <Text style={styles.message}>{message}</Text>
            
            <View style={styles.timeContainer}>
              <View style={styles.timeHeaderContainer}>
                <Icon name="clock-outline" size={24} color="#2193b0" />
                <Text style={styles.timeLabel}>Estimated Completion</Text>
              </View>
              <Text style={styles.timeValue}>
                {new Date(endTime).toLocaleString()}
              </Text>
              <View style={styles.countdownContainer}>
                <Icon name="timer-sand" size={20} color="#2193b0" />
                <Text style={styles.countdown}>{timeLeft}</Text>
              </View>
            </View>

            <View style={styles.infoContainer}>
              <Icon name="information" size={30} color="#2193b0" />
              <Text style={styles.infoText}>We're making things better</Text>
              <Text style={styles.subInfoText}>
                Thank you for your patience while we improve our service
              </Text>
            </View>
          </View>
        </Animated.View>
      </LinearGradient>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    width: responsiveWidth(340),
    backgroundColor: '#fff',
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 10,
  },
  headerGradient: {
    padding: 20,
    alignItems: 'center',
  },
  iconContainer: {
    height: 100,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  gearContainer: {
    marginRight: 20,
  },
  wrenchContainer: {
    marginLeft: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 0.5,
  },
  contentContainer: {
    padding: 24,
    backgroundColor: '#fff',
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    color: '#4a4a4a',
    lineHeight: 24,
    marginBottom: 24,
  },
  timeContainer: {
    backgroundColor: '#f8f9fa',
    padding: 20,
    borderRadius: 15,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  timeHeaderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    backgroundColor: 'rgba(33, 147, 176, 0.1)',
    padding: 10,
    borderRadius: 10,
  },
  timeLabel: {
    fontSize: 16,
    color: '#2193b0',
    fontWeight: '600',
    marginLeft: 8,
  },
  timeValue: {
    fontSize: 18,
    color: '#1a1a1a',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  countdownContainer: {
    backgroundColor: '#e8f5f7',
    padding: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdown: {
    fontSize: 15,
    color: '#2193b0',
    fontWeight: '600',
    marginLeft: 8,
  },
  infoContainer: {
    alignItems: 'center',
    paddingTop: 10,
  },
  infoText: {
    fontSize: 20,
    color: '#2193b0',
    fontWeight: '600',
    marginBottom: 8,
  },
  subInfoText: {
    fontSize: 14,
    color: '#6c757d',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default MaintenanceModal;
