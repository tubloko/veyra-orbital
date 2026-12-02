import { useEffect, useEffectEvent, type RefObject } from 'react';
import type { StationRoomId } from '@/config/station-rooms';
import { stationMotion } from '@/theme/scene-motion';
import { isAcceptingInput, turnStation, type StationMotion } from './station-motion';

type StationInputOptions = {
  viewport: HTMLElement;
  motionRef: RefObject<StationMotion>;
  pickRoom: (clientX: number, clientY: number) => StationRoomId | null;
  onRoomChosen: (roomId: StationRoomId) => void;
  requestFrame: () => void;
};

// Further than this and a press is a drag rather than a click on a room.
const clickTravelLimit = 6;

const keyTurns: Record<string, readonly [yaw: number, pitch: number]> = {
  ArrowLeft: [-stationMotion.keyTurnRadians, 0],
  ArrowRight: [stationMotion.keyTurnRadians, 0],
  ArrowUp: [0, -stationMotion.keyTurnRadians],
  ArrowDown: [0, stationMotion.keyTurnRadians],
};

/*
 * A mouse drag turns the station 1:1 around both axes, a click chooses the room under the
 * pointer, a mouse over a room highlights it, and arrow keys turn it while the viewport has
 * focus. Vertical movement of a touch belongs to the page, which scrolls through
 * `touch-action: pan-y`; Chrome still sends a few pointer moves before it cancels the pointer,
 * so a touch becomes a drag only once it is further sideways than vertically from where it
 * started, and far enough sideways, and then turns the station around the vertical alone.
 * Nothing responds until the approach ends.
 */
export function useStationInput({
  viewport,
  motionRef,
  pickRoom,
  onRoomChosen,
  requestFrame,
}: StationInputOptions) {
  const chooseRoom = useEffectEvent(onRoomChosen);
  const findRoom = useEffectEvent(pickRoom);
  const draw = useEffectEvent(requestFrame);

  useEffect(() => {
    const motion = motionRef.current;
    const drag = {
      pointerId: -1,
      isTouch: false,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      travelled: 0,
    };

    function hover(roomId: StationRoomId | null) {
      if (roomId !== motion.hoveredRoomId) {
        motion.hoveredRoomId = roomId;
        viewport.dataset.overRoom = String(roomId !== null);
        draw();
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0 || !isAcceptingInput(motion)) {
        return;
      }
      drag.pointerId = event.pointerId;
      drag.isTouch = event.pointerType === 'touch';
      drag.startX = event.clientX;
      drag.startY = event.clientY;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      drag.travelled = 0;
      viewport.setPointerCapture(event.pointerId);
    }

    function handlePointerMove(event: PointerEvent) {
      if (event.pointerId !== drag.pointerId) {
        if (event.pointerType === 'mouse' && isAcceptingInput(motion)) {
          hover(findRoom(event.clientX, event.clientY));
        }
        return;
      }
      const deltaX = event.clientX - drag.lastX;
      const deltaY = drag.isTouch ? 0 : event.clientY - drag.lastY;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      if (drag.isTouch) {
        const sideways = Math.abs(event.clientX - drag.startX);
        const isMostlySideways = sideways > Math.abs(event.clientY - drag.startY);
        drag.travelled =
          isMostlySideways || motion.isDragging ? Math.max(drag.travelled, sideways) : 0;
      } else {
        drag.travelled += Math.abs(deltaX) + Math.abs(deltaY);
      }
      if (drag.travelled <= clickTravelLimit) {
        return;
      }
      if (!motion.isDragging) {
        motion.isDragging = true;
        viewport.dataset.dragging = 'true';
        hover(null);
      }
      turnStation(
        motion,
        deltaX * stationMotion.dragRadiansPerPixel,
        deltaY * stationMotion.dragRadiansPerPixel,
        { isImmediate: true },
      );
      draw();
    }

    function endDrag(event: PointerEvent) {
      if (event.pointerId !== drag.pointerId) {
        return;
      }
      drag.pointerId = -1;
      const wasClick = event.type === 'pointerup' && drag.travelled <= clickTravelLimit;
      if (motion.isDragging) {
        motion.isDragging = false;
        viewport.dataset.dragging = 'false';
        draw();
      }
      if (wasClick) {
        const roomId = findRoom(event.clientX, event.clientY);
        if (roomId !== null) {
          chooseRoom(roomId);
        }
      }
    }

    function handlePointerLeave(event: PointerEvent) {
      if (event.pointerType === 'mouse' && event.pointerId !== drag.pointerId) {
        hover(null);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      const keyTurn = keyTurns[event.key];
      if (keyTurn === undefined || event.target !== viewport || !isAcceptingInput(motion)) {
        return;
      }
      event.preventDefault();
      turnStation(motion, keyTurn[0], keyTurn[1], { isImmediate: false });
      draw();
    }

    viewport.addEventListener('pointerdown', handlePointerDown);
    viewport.addEventListener('pointermove', handlePointerMove);
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
    viewport.addEventListener('pointerleave', handlePointerLeave);
    viewport.addEventListener('keydown', handleKeyDown);
    return () => {
      viewport.removeEventListener('pointerdown', handlePointerDown);
      viewport.removeEventListener('pointermove', handlePointerMove);
      viewport.removeEventListener('pointerup', endDrag);
      viewport.removeEventListener('pointercancel', endDrag);
      viewport.removeEventListener('pointerleave', handlePointerLeave);
      viewport.removeEventListener('keydown', handleKeyDown);
      delete viewport.dataset.dragging;
      delete viewport.dataset.overRoom;
    };
  }, [viewport, motionRef]);
}
