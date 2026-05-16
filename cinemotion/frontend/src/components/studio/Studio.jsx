import React from 'react'
import { motion } from 'framer-motion'
import LeftSidebar from './LeftSidebar'
import CanvasArea from './CanvasArea'
import RightPanel from './RightPanel'

export default function Studio() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{ display: 'flex', marginTop: 60, minHeight: 'calc(100vh - 60px)' }}
    >
      <LeftSidebar />
      <CanvasArea />
      <RightPanel />
    </motion.div>
  )
}
