import cv2
import numpy as np
import os
import shutil

# Ferrari F14 specifications
FERRARI_RED = np.array([0, 0, 255])  # BGR format for Ferrari red
MODEL_DEFINITION = {
    'ferrari_f14': {
        'color': FERRARI_RED,
        'shape_features': {
            'aspect_ratio': 9/16,  # Wide body
            'wheel_positions': [(0.1, 0.9), (0.9, 0.9)],  # Approximate wheel locations
            'grille_area': (0.4, 0.6, 0.6, 0.8),  # x1, y1, x2, y2
            'headlight_regions': [(0.2, 0.3), (0.4, 0.4)],  # Approximate positions
        },
        'color_ranges': [
            ([0, 50, 50], [10, 255, 255]),  # Dark red
            ([170, 50, 50], [180, 255, 255]),  # Light red
        ]
    }
}

def detect_car_region(frame):
    """Detect car region using color and shape heuristics"""
    hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
    car_mask = np.zeros(frame.shape[:2], dtype=np.uint8)

    # Combine Ferrari red ranges
    for lower, upper in MODEL_DEFINITION['ferrari_f14']['color_ranges']:
        mask = cv2.inRange(hsv, np.array(lower), np.array(upper))
        car_mask = cv2.bitwise_or(car_mask, mask)

    # Apply morphological operations to clean up mask
    kernel = np.ones((5, 5), np.uint8)
    car_mask = cv2.morphologyEx(car_mask, cv2.MORPH_CLOSE, kernel, iterations=2)

    return car_mask

def apply_ferrari_f14_style(frame):
    """Apply Ferrari F14 styling to the frame"""
    # Create a copy to avoid modifying original
    styled_frame = frame.copy()

    # Detect car region
    car_mask = detect_car_region(frame)

    # Apply Ferrari red color to detected car areas
    styled_frame[car_mask > 0] = MODEL_DEFINITION['ferrari_f14']['color']

    # Enhance contrast and saturation for Ferrari look
    hsv = cv2.cvtColor(styled_frame, cv2.COLOR_BGR2HSV)
    hsv[:, :, 1] = np.clip(hsv[:, :, 1] * 1.2, 0, 255)  # Increase saturation
    hsv[:, :, 2] = np.clip(hsv[:, :, 2] * 1.1, 0, 255)  # Increase brightness
    styled_frame = cv2.cvtColor(hsv, cv2.COLOR_HSV2BGR)

    # Add subtle Ferrari logo overlay (simplified)
    logo_color = (255, 255, 255)  # White
    center = (int(styled_frame.shape[1] * 0.5), int(styled_frame.shape[0] * 0.5))
    cv2.circle(styled_frame, center, 30, logo_color, -1)
    cv2.circle(styled_frame, (center[0]-40, center[1]-40), 10, (255, 0, 0), -1)  # Red circle

    return styled_frame

def process_video(input_path, output_path):
    """Process video to transform car into Ferrari F14"""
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

    print(f"Processing video: {input_path}")
    print(f"Total frames: {total_frames}, FPS: {fps}")

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break

        # Apply Ferrari F14 styling
        processed_frame = apply_ferrari_f14_style(frame)
        out.write(processed_frame)
        frame_count += 1

        if frame_count % 100 == 0:
            print(f"Processed {frame_count}/{total_frames} frames ({(frame_count/total_frames)*100:.1f}%)")

    cap.release()
    out.release()
    print(f"Video saved to {output_path}")
    print(f"Final file size: {os.path.getsize(output_path)} bytes")

if __name__ == "__main__":
    input_file = 'video-SIN-AUDIO.mp4'
    output_file = 'video-FERRARI-F14-RED.mp4'

    # Backup original file
    backup_file = 'video-SIN-AUDIO-original.mp4'
    if os.path.exists(input_file) and not os.path.exists(backup_file):
        shutil.copy2(input_file, backup_file)
        print(f"Backed up original video to {backup_file}")

    process_video(input_file, output_file)

    # Create a comparison script
    comparison_script = '''#!/usr/bin/env python3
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
'''
    with open('compare_videos.py', 'w') as f:
        f.write(comparison_script)
    os.chmod('compare_videos.py', 0o755)
    print("Created comparison script: compare_videos.py")