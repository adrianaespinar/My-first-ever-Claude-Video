import cv2
import numpy as np
import os

def apply_ferrari_red(frame):
    """Convert detected car areas to Ferrari red"""
    hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)

    # Ferrari red color ranges
    lower_red1 = np.array([0, 50, 50])
    upper_red1 = np.array([10, 255, 255])
    lower_red2 = np.array([170, 50, 50])
    upper_red2 = np.array([180, 255, 255])

    mask1 = cv2.inRange(hsv, lower_red1, upper_red1)
    mask2 = cv2.inRange(hsv, lower_red2, upper_red2)
    mask = cv2.bitwise_or(mask1, mask2)

    # Apply Ferrari red to car areas
    frame[mask > 0] = [0, 0, 255]

    return frame

def process_video(input_path, output_path):
    """Process video to change car color to Ferrari F14 red"""
    if not os.path.exists(input_path):
        raise FileNotFoundError(f"Input file {input_path} not found")

    cap = cv2.VideoCapture(input_path)
    if not cap.isOpened():
        raise ValueError("Could not open video file")

    fourcc = cv2.VideoWriter_fourcc(*'mp4v')
    fps = cap.get(cv2.CAP_PROP_FPS)
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

    out = cv2.VideoWriter(output_path, fourcc, fps, (width, height))

    frame_count = 0
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

    print(f"Processing {total_frames} frames...")

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break

        processed_frame = apply_ferrari_red(frame)
        out.write(processed_frame)
        frame_count += 1

        if frame_count % 500 == 0:
            print(f"Processed {frame_count}/{total_frames} frames ({(frame_count/total_frames)*100:.1f}%)")

    cap.release()
    out.release()
    print(f"Video saved to {output_path}")

if __name__ == "__main__":
    input_file = 'video-SIN-AUDIO.mp4'
    output_file = 'video-FERRARI-F14-RED.mp4'
    if os.path.exists(input_file):
        process_video(input_file, output_file)
    else:
        print(f"Input file {input_file} not found")