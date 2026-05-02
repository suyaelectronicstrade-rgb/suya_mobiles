import { StyleSheet } from 'react-native'
import React from 'react'
import CartScreen from '../../CartStack/CartScreen'
import CView from '../../../components/common/CView'

const Cart = () => {
  return (
    <CView style={{ flex: 1 }}>
      <CartScreen />
    </CView>
  )
}

export default Cart

const styles = StyleSheet.create({})