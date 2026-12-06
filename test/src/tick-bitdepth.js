/**
 * Copyright (c) 2017-2019 Rafael da Silva Rocha. MIT License.
 *
 * Tests for reducing 32-bit integer PCM to 8-bit unsigned PCM.
 *
 * 8-bit unsigned PCM uses 128 as silence. Samples that are almost zero
 * (1 and -1 on a 32-bit scale) must collapse onto that silence instead of
 * being amplified by the conversion.
 *
 */

var assert = assert || require('assert');
var WaveFile = WaveFile || require('../loader.js');

describe('32-bit integer to 8-bit unsigned bit depth', function() {

    var wav = new WaveFile();
    wav.fromScratch(1, 8000, '32', [1, -1, 0, 2147483647]);
    wav.toBitDepth('8');

    it('sample rate must stay 8000', function() {
        assert.equal(wav.fmt.sampleRate, 8000);
    });
    it('near-zero positive 1 must map to silence 128', function() {
        assert.equal(wav.getSample(0), 128);
    });
    it('near-zero negative -1 must map to silence 128', function() {
        assert.equal(wav.getSample(1), 128);
    });
    it('zero must map to silence 128', function() {
        assert.equal(wav.getSample(2), 128);
    });
    it('full scale 2147483647 must map to 255', function() {
        assert.equal(wav.getSample(3), 255);
    });
    it('the four unsigned samples must be 128,128,128,255', function() {
        assert.deepEqual(Array.from(wav.data.samples),
            [128, 128, 128, 255]);
    });
});

describe('16-bit full scale to 8-bit unsigned', function() {

    var wav = new WaveFile();
    wav.fromScratch(1, 8000, '16', [32767, -32768]);
    wav.toBitDepth('8');

    it('32767 must map to 255', function() {
        assert.equal(wav.getSample(0), 255);
    });
    it('-32768 must map to 0', function() {
        assert.equal(wav.getSample(1), 0);
    });
    it('the two unsigned samples must be 255,0', function() {
        assert.deepEqual(Array.from(wav.data.samples), [255, 0]);
    });
});
