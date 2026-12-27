import cv2
import numpy as np
import os

def show_side_by_side(original_path, edited_path):
    cap1 = cv2.VideoCapture(original_path)
    cap2 = cv2.VideoCapture(edited_path)

    while cap1.isOpened() and cap2.isOpened():
        ret1, frame1 = cap1.read()
        ret2, frame2 = cap2.read()
        if not ret1 or not ret2:
            break

        # Stack frames horizontally
        combined = np.hstack((frame1, frame2))
        cv2.imshow('Original (left) vs Ferrari F14 (right)', combined)
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    cap1.release()
    cap2.release()
    cv2.destroyAllWindows()

if __name__ == "__main__":
    show_side_by_side('video-SIN-AUDIO-original.mp4', 'video-FERRARI-F14-RED.mp4')