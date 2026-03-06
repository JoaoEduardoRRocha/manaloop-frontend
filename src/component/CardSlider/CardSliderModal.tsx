import React from 'react'
import { Modal } from '../Modal/Modal'
import CardSlider from './CardSlider'
import type { Card } from '../../types/card'

export interface CardSliderModalProps {
  cards: Card[]
  initialIndex?: number
  onClose: () => void
}

export const CardSliderModal: React.FC<CardSliderModalProps> = ({
  cards,
  initialIndex = 0,
  onClose,
}) => (
  <Modal
    onClose={onClose}
    title="Visualizar carta"
    modalBoxClassName="modal-box--slider"
  >
    <CardSlider
      cards={cards}
      initialIndex={initialIndex}
      onClose={onClose}
    />
  </Modal>
)

export default CardSliderModal
